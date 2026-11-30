/* SRTM Foundry document support. No external libraries or account required. */
(function(root) {
  'use strict';
  var enc = new TextEncoder();
  var dec = new TextDecoder();
  var NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function xml(s) { return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function safeName(s) { return String(s||'srtm').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,54)||'srtm'; }
  function crc32(bytes) {
    var crc = 0xffffffff;
    for(var i=0;i<bytes.length;i++) {
      crc ^= bytes[i];
      for(var j=0;j<8;j++) crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  function little(size,fields) {
    var b = new Uint8Array(size), v = new DataView(b.buffer);
    fields.forEach(function(f){ if(f[1] === 2) v.setUint16(f[0],f[2],true); else v.setUint32(f[0],f[2],true); });
    return b;
  }
  function zipStore(files) {
    var locals=[], centrals=[], offset=0;
    Object.keys(files).forEach(function(name) {
      var title=enc.encode(name), content=typeof files[name] === 'string' ? enc.encode(files[name]) : files[name];
      var crc=crc32(content), size=content.byteLength;
      var local=little(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x0800],[8,2,0],[14,4,crc],[18,4,size],[22,4,size],[26,2,title.length]]);
      locals.push(local,title,content);
      var central=little(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x0800],[10,2,0],[16,4,crc],[20,4,size],[24,4,size],[28,2,title.length],[42,4,offset]]);
      centrals.push(central,title);
      offset+=30+title.length+size;
    });
    var centralSize=centrals.reduce(function(n,b){return n+b.length;},0);
    var end=little(22,[[0,4,0x06054b50],[8,2,Object.keys(files).length],[10,2,Object.keys(files).length],[12,4,centralSize],[16,4,offset]]);
    return new Blob(locals.concat(centrals,[end]),{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  function paragraph(line,index) {
    var heading=index===0, strong=/^[A-Za-z][^:]{1,44}:\s/.test(line);
    var style=(heading ? '<w:pPr><w:spacing w:after="240"/><w:keepNext/></w:pPr>' : '<w:pPr><w:spacing w:after="96"/></w:pPr>');
    var font=heading?'<w:rPr><w:b/><w:sz w:val="34"/><w:color w:val="167D97"/></w:rPr>':strong?'<w:rPr><w:sz w:val="22"/></w:rPr>':'';
    var chunks=line?line.split('\t').map(function(c){return '<w:r>'+font+'<w:t xml:space="preserve">'+xml(c)+'</w:t></w:r>';}).join('<w:r><w:tab/></w:r>'):'<w:r><w:t></w:t></w:r>';
    return '<w:p>'+style+chunks+'</w:p>';
  }
  function makeDocx(text,meta) {
    var paragraphs=String(text||'SRTM Foundry').replace(/\r\n?/g,'\n').split('\n');
    var documentXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+NS+'"><w:body>'+
      paragraphs.map(paragraph).join('')+
      '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1224" w:right="1224" w:bottom="1224" w:left="1224"/></w:sectPr></w:body></w:document>';
    var files={
      '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="json" ContentType="application/json"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      '_rels/.rels':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      'word/document.xml':documentXml
    };
    if(meta)files['srtm/foundry.json']=JSON.stringify({format:'SRTM-Foundry-Word-v1',data:meta});
    return zipStore(files);
  }
  function rtfEscape(s) {
    return String(s||'').replace(/[\\{}]/g,function(c){return '\\'+c;}).replace(/[\u0080-\uffff]/g,function(c){
      var n=c.charCodeAt(0); return '\\u'+(n>32767?n-65536:n)+'?';
    }).replace(/\r\n?|\n/g,'\\par\n');
  }
  function makeRtf(text) {
    return new Blob(['{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0\\fswiss Aptos;}}\\viewkind4\\uc1\\pard\\fs24\n'+rtfEscape(text)+'\n}'],{type:'application/rtf'});
  }
  function unzipEntries(buffer) {
    var bytes=new Uint8Array(buffer), view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), length=bytes.length;
    var end=-1; for(var i=length-22;i>=Math.max(0,length-65557);i--)if(view.getUint32(i,true)===0x06054b50){end=i;break;}
    if(end<0)throw new Error('Not a readable DOCX archive.');
    var entries={},n=view.getUint16(end+10,true),pos=view.getUint32(end+16,true);
    if(n>10000)throw new Error('Word document contains too many files.');
    for(var x=0;x<n;x++){
      if(view.getUint32(pos,true)!==0x02014b50)throw new Error('Malformed DOCX central directory.');
      var method=view.getUint16(pos+10,true),size=view.getUint32(pos+20,true),
          filenameLen=view.getUint16(pos+28,true),extraLen=view.getUint16(pos+30,true),commentLen=view.getUint16(pos+32,true),
          localOff=view.getUint32(pos+42,true),name=dec.decode(bytes.slice(pos+46,pos+46+filenameLen));
      if(size>24000000)throw new Error('Document is too large to process here.');
      if(view.getUint32(localOff,true)!==0x04034b50)throw new Error('Malformed DOCX local entry.');
      var dataOffset=localOff+30+view.getUint16(localOff+26,true)+view.getUint16(localOff+28,true);
      entries[name]={method:method, data:bytes.slice(dataOffset,dataOffset+size)};
      pos+=46+filenameLen+extraLen+commentLen;
    }
    return entries;
  }
  async function extractEntry(entry) {
    if(!entry)return null;
    if(entry.method===0)return dec.decode(entry.data);
    if(entry.method!==8)throw new Error('Word document uses unsupported compression.');
    if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot read compressed DOCX; use a current Chrome, Edge, or Firefox.');
    var stream=new Blob([entry.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    var uncompressed=await new Response(stream).arrayBuffer();
    if(uncompressed.byteLength>30000000)throw new Error('Document expands to an unsafe size.');
    return dec.decode(uncompressed);
  }
  function documentText(docXml) {
    var doc=new DOMParser().parseFromString(docXml,'application/xml');
    if(doc.querySelector('parsererror'))throw new Error('Malformed Word document.');
    var paragraphs=Array.from(doc.getElementsByTagNameNS(NS,'p'));
    return paragraphs.map(function(p){
      return Array.from(p.getElementsByTagNameNS(NS,'t')).map(function(t){return t.textContent||'';}).join('');
    }).join('\n').trim();
  }
  function plainRtf(content) {
    var x=String(content||'');
    x=x.replace(/\{\\(?:fonttbl|colortbl|stylesheet|info|pict)[\s\S]*?\}/gi,'');
    x=x.replace(/\\par\b ?/gi,'\n').replace(/\\line\b ?/gi,'\n').replace(/\\tab\b ?/gi,'\t');
    x=x.replace(/\\u(-?\d+)\??/gi,function(_,v){var n=Number(v);return String.fromCharCode(n<0?n+65536:n);});
    x=x.replace(/\\'[0-9a-fA-F]{2}/g,function(m){return String.fromCharCode(parseInt(m.slice(2),16));});
    x=x.replace(/\\[a-zA-Z]+-?\d* ?/g,'').replace(/\\([\\{}])/g,'$1');
    return x.replace(/[{}]/g,'').trim();
  }
  async function importFile(file) {
    if(!file || file.size>8000000)throw new Error('Choose a Word or text document smaller than 8 MB.');
    var name=file.name.toLowerCase(),text='',meta=null;
    if(name.endsWith('.docx')){
      var entries=unzipEntries(await file.arrayBuffer());
      var doc=await extractEntry(entries['word/document.xml']);
      if(!doc)throw new Error('This DOCX has no readable document.xml file.');
      text=documentText(doc);
      var metadata=await extractEntry(entries['srtm/foundry.json']);
      if(metadata){try{var parsed=JSON.parse(metadata);if(parsed.format==='SRTM-Foundry-Word-v1')meta=parsed.data;}catch(e){}}
    } else if(name.endsWith('.rtf'))text=plainRtf(await file.text());
    else if(name.endsWith('.txt'))text=(await file.text()).trim();
    else if(name.endsWith('.doc'))throw new Error('Older binary .doc files need Save As .docx in Word before importing.');
    else throw new Error('Choose a .docx, .rtf or .txt file.');
    if(!text)throw new Error('No readable text found in this file.');
    return {text:text.slice(0,95000),meta:meta};
  }
  root.SRTMWord={makeDocx:makeDocx,makeRtf:makeRtf,importFile:importFile,safeName:safeName};
})(window);

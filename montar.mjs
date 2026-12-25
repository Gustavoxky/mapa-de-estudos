// Gera site/index.html a partir de conteudo/. Uso: npm install && node montar.mjs
import fs from 'node:fs';import {marked} from 'marked';
const ler=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const aulas=(arq,id)=>ler(`conteudo/${arq}.md`).split(/^## /m).slice(1).map((s,i)=>{
  const [nome,...r]=s.split('\n');const [corpo,c='']=r.join('\n').split(/^### Cartões$/m);
  const cartoes=[...c.matchAll(/\*\*P:\*\* (.+)\n\*\*R:\*\* (.+)/g)].map((m,j)=>({id:`${id}-${i+1}-${j+1}`,p:m[1],r:m[2]}));
  return{id:`${id}-${i+1}`,nome,html:marked.parse(corpo),texto:corpo,cartoes}});
const d=JSON.parse(ler('conteudo/trilhas.json')).map(t=>({...t,aulas:aulas(t.id,t.id)}));
const ordem=['engenharia','arquitetura','system-design','solucoes','ia','pentest','futuro','staff','especialista','fundamentos','pesquisa'];
for(const t of d)t.grupo=t.id==='futuro'?'Temas novos que sugiro':ordem.indexOf(t.id)<6?'Temas que você pediu':'Para ir mais fundo';
const pos=t=>(ordem.indexOf(t.id)+1)||99;d.sort((a,b)=>pos(a)-pos(b));
fs.writeFileSync(new URL('site/index.html',import.meta.url),ler('modelo.html').replace('/*DADOS*/',()=>JSON.stringify(d).replace(/</g,'\\u003c')));
for(const t of d)console.log(t.nome,t.aulas.length,'aulas',t.aulas.map(a=>a.cartoes.length).join(','));

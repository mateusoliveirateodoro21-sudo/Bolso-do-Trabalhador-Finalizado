// Calculadora de IPVA 2027 (SP) — Bolso do Trabalhador
// Regras: Lei 13.296/2008 (alíquotas e isenções), Lei 18.386/2025 (motos até 180 cc),
// Lei 18.065/2024 (híbridos flex/etanol e hidrogênio: 1% em 2027) e Decreto 70.960/2026 (calendário).
(function(){
"use strict";
var F=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
function M(x){return F.format(x)}
function r2(x){return Math.round(x*100+1e-9)/100}
// UFESP de 2026 (R$ 38,42). A de 2027 ainda não saiu; trocar aqui quando a Sefaz-SP publicar.
var U=38.42,ANO=2027;
var DIA={1:11,2:12,3:13,4:14,5:15,6:18,7:19,8:20,9:21,0:22};
// Dias sem expediente bancário em 2027 (feriados nacionais, Carnaval e 9 de julho em SP)
var FER=["2027-01-01","2027-02-08","2027-02-09","2027-03-26","2027-04-21","2027-05-01","2027-05-27","2027-07-09","2027-09-07","2027-10-12","2027-11-02","2027-11-15","2027-11-20","2027-12-25"];
var WD=["dom","seg","ter","qua","qui","sex","sáb"];
var AL={carro:.04,moto:.02,cs:.02,hibrido:.01,gnv:.03,onibus:.02,caminhao:.015};
function z(n){return("0"+n).slice(-2)}
function iso(d){return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())}
function due(m,d){var o=new Date(ANO,m-1,d),x=new Date(ANO,m-1,d);while(x.getDay()===0||x.getDay()===6||FER.indexOf(iso(x))>=0)x.setDate(x.getDate()+1);return{o:o,x:x,s:x.getTime()!==o.getTime()}}
function ds(q){return z(q.x.getDate())+"/"+z(q.x.getMonth()+1)}
function fd(q){return ds(q)+" ("+WD[q.x.getDay()]+")"}
function why(q){if(!q.s)return"";var w=q.o.getDay();return"O dia "+q.o.getDate()+" cai "+(w===6?"num sábado":w===0?"num domingo":"num feriado")+", então vale o próximo dia útil."}
function $(i){return document.getElementById(i)}
function num(i){var e=$(i);if(!e)return 0;var v=parseFloat(e.value);return isFinite(v)?v:0}
function row(i,on){var d=$(i);if(!d)return;d.hidden=!on;var t=d.previousElementSibling;if(t)t.hidden=!on}
function pct(a){return(a*100).toLocaleString("pt-BR",{maximumFractionDigits:1})+"%"}
function run(){
var tp=$("tipo").value,cil=$("cil").value,vv=Math.max(0,num("vv")),ano=Math.round(num("ano")),pl=parseInt($("pl").value,10);
$("wcil").hidden=tp!=="moto";
var a=AL[tp]||.04,msg=[],isento="";
if(tp==="gnv"&&ano>2008){a=.04;msg.push("A alíquota de 3% para carro adaptado para GNV vale só para os fabricados até 2008. Para o seu, a conta usa 4%.")}
if(tp==="moto"&&cil==="pf180")isento="Moto de até 180 cc no nome de pessoa física não paga IPVA em SP desde 2026 (Lei 18.386/2025). A isenção é automática, mas exige registro e licenciamento em dia.";
if(ano>=1900&&ano<=2006)isento="Veículo fabricado em "+ano+" tem mais de 20 anos e não paga IPVA em 2027. A isenção é automática.";
if(!isento&&ano===2007&&tp!=="caminhao"&&tp!=="onibus")msg.push("<b>Veículo 2007:</b> a Constituição (Emenda 137/2025) livra do IPVA os veículos com 20 anos ou mais. A Sefaz-SP, porém, só tem isentado quem já tinha 20 anos completos em 1º de janeiro e, em 2026, cobrou os de 2006. Se a cobrança aparecer para o seu, os valores abaixo valem. Veja as perguntas frequentes.");
if(!isento&&tp==="hibrido")msg.push(vv>261154.45?"<b>Atenção:</b> a alíquota de 1% vale até o limite de valor da lei (R$ 261.154,45 em 2026, corrigido pela inflação para 2027). Acima dele, o híbrido paga 4%.":"A alíquota de 1% vale para híbridos com motor a etanol ou flex e para carros a hidrogênio que cumprem as regras da Lei 18.065/2024. Híbrido só a gasolina e carro elétrico pagam 4%.");
if(!isento&&ano>=ANO)msg.push("Comprou o veículo zero em 2027? O prazo é outro: veja a pergunta sobre carro zero mais abaixo.");
if(!isento&&vv<=0)msg.unshift("<b>Digite o valor venal do veículo</b> para ver a conta.");
var al=$("al");
if(isento){al.className="al ok";al.innerHTML="<b>Isento do IPVA 2027 ✅</b>"+isento;al.hidden=false}
else if(msg.length){al.className="al";al.innerHTML=msg.join("<br><br>");al.hidden=false}
else al.hidden=true;
var trk=tp==="caminhao",D=DIA[pl],qj=due(1,D),qf=trk?due(4,22):due(2,D);
var ok=!isento&&vv>0,ip=ok?r2(vv*a):0,jan=r2(ip*.97),eco=r2(ip-jan);
var n=ip>=10*U?5:ip>=8*U?4:ip>=6*U?3:0;
var ms=trk?([[3,5,7,8,9],[3,5,7,8],[3,5,7]][5-n]||[]):[1,2,3,4,5].slice(0,n);
var pa=n?r2(ip/n):0,ul=n?r2(ip-pa*(n-1)):0,mes=r2(ip/12);
$("o-al").textContent=isento?"Isento":pct(a);
$("t-jan").textContent="À vista em janeiro (até "+ds(qj)+"), com 3% de desconto";
$("t-fev").textContent=trk?"À vista sem desconto (até "+ds(qf)+")":"À vista em fevereiro (até "+ds(qf)+"), sem desconto";
["o-ipva","o-jan","o-eco","o-fev","o-par","o-mes"].forEach(function(i){row(i,!isento)});
$("o-ipva").textContent=ok?M(ip):"–";
$("o-jan").textContent=ok?M(jan):"–";
$("o-eco").textContent=ok?M(eco):"–";
$("o-fev").textContent=ok?M(ip):"–";
$("o-par").textContent=ok?(n?n+"x de "+M(pa)+(ul!==pa?" (última de "+M(ul)+")":""):"Só à vista (abaixo de "+M(6*U)+")"):"–";
$("o-mes").textContent=ok?M(mes)+" por mês":"–";
$("t-tot").textContent=isento?"IPVA 2027":"À vista em janeiro";
$("o-tot").textContent=isento?M(0):ok?M(jan):"–";
var cal=$("cal"),ev=[];
if(ok){
ev.push([qj,"<b>Último dia para pagar à vista com 3% de desconto:</b> "+M(jan)+(n&&!trk?". Ou a 1ª parcela, de "+M(pa):"")+"."]);
if(trk){
ev.push([qf,"<b>Último dia para pagar à vista sem desconto:</b> "+M(ip)+"."]);
ms.forEach(function(m,i){ev.push([due(m,22),(i+1)+"ª parcela: "+M(i===n-1?ul:pa)+"."])});
}else{
ev.push([qf,"<b>À vista sem desconto:</b> "+M(ip)+(n?". Ou a 2ª parcela, de "+M(pa):"")+"."]);
for(var i=2;i<n;i++)ev.push([due(i+1,D),(i+1)+"ª parcela: "+M(i===n-1?ul:pa)+"."]);
}
ev.sort(function(x,y){return x[0].x-y[0].x});
cal.innerHTML="<h3>Suas datas do IPVA 2027</h3><ul>"+ev.map(function(e){return"<li><b class=\"dt\">"+fd(e[0])+"</b> "+e[1]+(e[0].s?"<small>"+why(e[0])+"</small>":"")+"</li>"}).join("")+"</ul>"+(n?"":"<p class=\"pzs\">Com IPVA abaixo de "+M(6*U)+" não dá para parcelar.</p>");
cal.hidden=false;
}else cal.hidden=true;
var ps=$("passo");
if(ok){
var fx=n===5?"passa de 10 UFESPs ("+M(10*U)+"), então dá para dividir em até 5 vezes":n===4?"fica entre 8 e 10 UFESPs ("+M(8*U)+" a "+M(10*U-.01)+"), então dá para dividir em até 4 vezes":n===3?"fica entre 6 e 8 UFESPs ("+M(6*U)+" a "+M(8*U-.01)+"), então dá para dividir em até 3 vezes":"fica abaixo de 6 UFESPs ("+M(6*U)+"), então só dá para pagar à vista";
$("pzc").innerHTML="<p class=\"pzn\"><b>1. IPVA:</b> valor venal × alíquota = "+M(vv)+" × "+pct(a)+" = <b>"+M(ip)+"</b></p>"+
"<p class=\"pzn\"><b>2. Desconto de 3%:</b> "+M(ip)+" − "+M(eco)+" = <b>"+M(jan)+"</b>, pagando tudo até "+ds(qj)+"</p>"+
"<p class=\"pzn\"><b>3. Parcelas:</b> o IPVA "+fx+(n?": "+M(ip)+" ÷ "+n+" = <b>"+M(pa)+"</b>":"")+"</p>"+
"<p class=\"pzn\"><b>4. Para o ano que vem:</b> "+M(ip)+" ÷ 12 = <b>"+M(mes)+" por mês</b></p>"+
"<p class=\"pzs\">Limites das parcelas calculados com a UFESP de 2026 (R$ 38,42). A Sefaz-SP usa a UFESP de 2027, que ainda vai ser divulgada.</p>";
ps.hidden=false;
}else ps.hidden=true;
var w=$("wa");
if(w){var L=["🚗 *IPVA 2027 SP*",""];
if(isento)L.push("✅ "+(tp==="moto"?"Minha moto é isenta":"Meu veículo é isento")+" do IPVA 2027.");
else if(ok){L.push("💰 IPVA: *"+M(ip)+"*");L.push("• À vista até "+ds(qj)+", com 3% de desconto: "+M(jan));if(n)L.push("• Ou "+n+"x de "+M(pa))}
L.push("");L.push("Resultado estimado.");L.push("👉 Calcule o seu: https://bolsodotrabalhador.com.br/ipva?wa");
w.href="https://wa.me/?text="+encodeURIComponent(L.join("\n"))}
}
Array.prototype.forEach.call(document.querySelectorAll(".calc input,.calc select"),function(e){e.addEventListener("input",run);e.addEventListener("change",run)});
var pr=$("pr");if(pr)pr.addEventListener("click",function(){window.print()});
run();
})();

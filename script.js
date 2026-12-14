const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const ancho = canvas.width;
const alto = canvas.height;
const peces = [];
const circulos = [];
let tiempo = 0;
let velocidad = 1;
let pausa = false;
let modo = "comida";
let objetivo;
const vuelta = Math.PI * 2;
const naranja = "#ff572d", blanco = "#fff4d9", negro = "#273637";

// Posición, dirección, tamaño y colores de cada koi.
function agregar(x,y,angulo,talla,base,mancha){
    peces.push({x,y,angulo,talla,base,mancha,fase:peces.length*2});
}
agregar(204,166,0.5,1.08,blanco,naranja);
agregar(390,93,2.75,.76,naranja,negro);
agregar(515,214,-.65,1.25,blanco,naranja);
agregar(738,122,1.2,.88,"#ffc054",blanco);
agregar(899,208,2.4,1.05,naranja,blanco);
agregar(711,366,3.48,1.15,blanco,negro);
agregar(446,375,.25,.93,naranja,blanco);
agregar(238,314,-1.2,.8,"#ffbc48",naranja);
agregar(947,409,3.7,.71,blanco,naranja);

function ovalo(x,y,rx,ry,color,giro=0){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,giro,0,vuelta);
    ctx.fill();
}
function aro(x,y,r,color){
    ctx.strokeStyle=color;
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(x,y,r,0,vuelta);
    ctx.stroke();
}
function hoja(x,y,r,giro,color){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(giro);
    ovalo(3,7,r,r,"#07353755");
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.arc(0,0,r,.18,vuelta-.18);
    ctx.fill();
    for(let j=1;j<12;j++){
        ctx.rotate(vuelta/12);
        ovalo(r*.5,0,r*.42,.7,"#ffffc735");
    }
    ctx.restore();
}
function flor(x,y){
    ctx.save();
    ctx.translate(x,y);
    ovalo(0,4,30,29,"#003c3a44");
    for(let i=0;i<16;i++){
        ctx.rotate(2.4);
        if(i<9) ovalo(15,0,18,8,"#ffbbc0");
        else ovalo(9,0,13,6,"#fff1df");
    }
    ovalo(0,0,8,8,"#ffb128");
    ctx.restore();
}

function dibujarPez(p){
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.rotate(p.angulo);
    ctx.scale(p.talla,p.talla);
    let aleteo=Math.sin(tiempo*5+p.fase);
    for(let lado of [-1,1]){
        ovalo(3,18*lado,15,6,"#ffefd69c",lado*(-.65+aleteo*.18));
        ovalo(-22,10*lado,10,4,"#ffefd69c",-lado*.6);
    }
    ctx.save();
    ctx.translate(-32,0);
    ctx.rotate(.48*aleteo);
    ovalo(-16,-6,18,5,"#fff0cad6",.42);
    ovalo(-16,6,18,5,"#fff0cad6",-.42);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-44,0);
    ctx.bezierCurveTo(-15,-10,0,-21,24,-14);
    ctx.bezierCurveTo(45,-9,45,9,24,14);
    ctx.bezierCurveTo(0,21,-15,10,-44,0);
    ctx.fillStyle=p.base;
    ctx.fill();
    ctx.clip();
    ovalo(21,-3,10,11,p.mancha);
    ovalo(12,-8,8,6,p.mancha);
    ovalo(-2,8,11,9,p.mancha);
    ovalo(-17,-5,9,8,p.mancha);
    if(p.fase%6===0) ovalo(3,-7,5,6,negro);
    if(p.mancha===negro) ovalo(18,4,8,7,naranja);
    ovalo(-8,-1,17,2,"#ffffff60");
    for(let lado of [-1,1]){
        ovalo(28,10*lado,3,3,negro);
        ovalo(29,9*lado,1,1,blanco);
    }
    ctx.restore();
}

// El pez gira poco a poco hacia la comida o en sentido opuesto a la onda.
function mover(p,dt){
    let rapidez=26+5*p.talla;
    p.angulo+=Math.sin(tiempo*1.5+p.fase)*dt*.55;
    if(objetivo){
        let dx=objetivo.x-p.x, dy=objetivo.y-p.y;
        let distancia=Math.hypot(dx,dy);
        let comer=objetivo.tipo==="comida";
        if(comer || distancia<320){
            let destino=Math.atan2(dy,dx);
            if(!comer) destino+=Math.PI;
            if(comer && distancia<70) destino+=1.35;
            let giro=destino-p.angulo;
            p.angulo+=Math.atan2(Math.sin(giro),Math.cos(giro))*dt*5;
            rapidez=comer ? 119 : 178;
        }
    }
    p.x+=Math.cos(p.angulo)*rapidez*dt;
    p.y+=Math.sin(p.angulo)*rapidez*dt;
    let margen=50*p.talla;
    if(p.x<margen || p.x>ancho-margen){
        p.angulo=Math.PI-p.angulo;
        p.x=Math.max(margen,Math.min(ancho-margen,p.x));
    }
    if(p.y<margen || p.y>alto-margen){
        p.angulo=-p.angulo;
        p.y=Math.max(margen,Math.min(alto-margen,p.y));
    }
}

const agua=ctx.createLinearGradient(0,0,ancho,alto);
agua.addColorStop(0,"#085155");
agua.addColorStop(.55,"#178581");
agua.addColorStop(1,"#084957");
function pintar(){
    ctx.fillStyle=agua;
    ctx.fillRect(0,0,ancho,alto);
    for(let i=0;i<135;i++){
        let x=i*137%ancho, y=i*i*23%alto;
        ovalo(x,y,12+i%24,10+i%13,"#022e3618",i);
        ovalo(x+Math.sin(tiempo+i)*6,y+16,2+i%3,1,"#ccfff982");
    }
    for(let i=0;i<6;i++){
        let radio=(tiempo*23+i*27)%105;
        aro((i*389+83)%ancho,(i*187+39)%alto,radio,"rgba(219,255,245,"+(.25-radio/420)+")");
    }
    for(let p of peces) ovalo(p.x+10,p.y+15,42*p.talla,13*p.talla,"#00272f44",p.angulo);
    for(let p of peces) dibujarPez(p);
    let vaiven=Math.sin(tiempo)*3;
    for(let lado=0;lado<2;lado++){
        ctx.save();
        if(lado===1){ctx.translate(ancho,alto);ctx.rotate(Math.PI);}
        hoja(17,27,76,1.1,"#669f57");
        hoja(124,4,52,.6,"#9ac55e");
        hoja(47,121+vaiven,46,5,"#4c935a");
        hoja(105,77,35,2,"#83b755");
        flor(76,56+vaiven);
        hoja(29,alto-32,66,-1,"#67a45b");
        hoja(107,alto-24+vaiven,38,4,"#96bf62");
        ctx.restore();
    }
    for(let c of circulos) aro(c.x,c.y,c.r,"rgba(255,255,232,"+(.8-c.r/300)+")");
    if(objetivo && objetivo.tipo==="comida"){
        for(let i=0;i<9;i++) ovalo(objetivo.x+Math.sin(i*4)*18,objetivo.y+Math.cos(i*2)*16,4,4,"#ffce64");
    }
}

function tocar(x,y){
    if(pausa) return;
    objetivo={x,y,tipo:modo,fin:tiempo+(modo==="comida"?4:1.2)};
    circulos.push({x,y,r:3},{x,y,r:24});
}
canvas.addEventListener("pointerdown",function(e){
    let area=canvas.getBoundingClientRect();
    tocar((e.clientX-area.left)*ancho/area.width,(e.clientY-area.top)*alto/area.height);
});
canvas.onkeydown=function(e){if(e.key==="Enter") tocar(ancho/2,alto/2);};
function elegir(tipo){
    modo=tipo;
    objetivo=undefined;
    document.querySelector("#comida").setAttribute("aria-pressed",tipo==="comida");
    document.querySelector("#ondas").setAttribute("aria-pressed",tipo==="ondas");
    document.querySelector("#guia").textContent=tipo==="comida"?"Toca el agua para darles de comer a los peces.":"Toca el agua para crear ondas y alejar a los peces cercanos.";
}
document.querySelector("#comida").onclick=()=>elegir("comida");
document.querySelector("#ondas").onclick=()=>elegir("ondas");
document.querySelector("#ritmo").oninput=function(){
    velocidad=Number(this.value);
    document.querySelector("output").textContent=velocidad.toFixed(1)+"×";
};
document.querySelector("#pausa").onclick=function(){
    pausa=!pausa;
    document.body.classList.toggle("pausa",pausa);
    this.textContent=pausa?"▶ Reanudar":"Ⅱ Pausar";
    document.querySelector("#estado").textContent=pausa?"En pausa":"En movimiento";
};
let anterior=0;
function animar(ahora){
    let dt=Math.min((ahora-anterior)/1000,.035)*velocidad;
    anterior=ahora;
    if(!pausa){
        tiempo+=dt;
        if(objetivo && tiempo>objetivo.fin) objetivo=undefined;
        for(let p of peces) mover(p,dt);
        for(let c of circulos) c.r+=dt*145;
        while(circulos.length && circulos[0].r>240) circulos.shift();
        pintar();
    }
    requestAnimationFrame(animar);
}
requestAnimationFrame(animar);

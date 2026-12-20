/* ================================================================
   活动搭建 3D 素材库 · 单一共享组件源 components.js

   这是全部构件的唯一实现：桁架/铝架/雷亚架/LED背架/舞台/LED屏/
   灯光/音响/展陈/家具场地/合唱台阶/PVC立体字/特效（含彩烟机）/仪式氛围（启动球/剪彩/推杆/揭牌/香槟塔/颁奖台/花篮/奠基石/红地毯/罗马柱/气球链）/常用组合，都在这一份文件里。
   素材库页面加载这份文件渲染；任何新场景构建时把这份文件原样嵌入
   （复制到场景 assets/ 再 <script src>，或整段内嵌），然后只报
   EB.组件名 + 参数摆位置，不许照规格重写零件。

   改素材库 = 先改这份文件，再同步素材库页面的 assets/components.js；
   之后新调用的场景自动是新版。已交付的旧场景是嵌入时的快照，
   要同步新版需对该场景做一次刷新编辑（换上最新 components.js）。

   前提：先加载 Three.js 全局 THREE，且带 RoundedBoxGeometry
   （素材库 assets/three.min.js 同款打包即可，不要外链 CDN）。
   经典脚本，无模块语法；单位米，Y 轴向上，+Z 为正面。
   对外调用层 EB 在文件末尾，清单与示例见同目录 README.md。
   ================================================================ */
"use strict";
var V=function(x,y,z){return new THREE.Vector3(x,y,z);};
var DEG=Math.PI/180;

/* ---------- 画布纹理 ---------- */
function makeTex(w,h,draw){
  var c=document.createElement("canvas"); c.width=w; c.height=h;
  draw(c.getContext("2d"),w,h);
  var t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  return t;
}
function noiseOver(g,w,h,n,colors,aMax,sMax){
  for(var i=0;i<n;i++){
    g.globalAlpha=Math.random()*aMax;
    g.fillStyle=colors[(Math.random()*colors.length)|0];
    var s=1+Math.random()*sMax;
    g.fillRect(Math.random()*w,Math.random()*h,s,s*0.7);
  }
  g.globalAlpha=1;
}
var carpetTex=makeTex(512,512,function(g,w,h){
  g.fillStyle="#8e151d"; g.fillRect(0,0,w,h);
  noiseOver(g,w,h,9000,["#a8232a","#741118","#b93330","#5f0d13"],0.5,2.4);
  g.globalAlpha=0.10; g.fillStyle="#5e0c11";
  for(var y=0;y<h;y+=4) g.fillRect(0,y,w,1);
  g.globalAlpha=1;
});
carpetTex.wrapS=carpetTex.wrapT=THREE.RepeatWrapping;
var greyCarpetTex=makeTex(512,512,function(g,w,h){
  g.fillStyle="#3a3d42"; g.fillRect(0,0,w,h);
  noiseOver(g,w,h,9000,["#4a4e55","#2c2f34","#565b63","#23262b"],0.5,2.4);
});
greyCarpetTex.wrapS=greyCarpetTex.wrapT=THREE.RepeatWrapping;

function skirtTexture(){
  var t=makeTex(512,256,function(g,w,h){
    g.fillStyle="#22242a"; g.fillRect(0,0,w,h);
    var pleat=w/9;
    for(var i=0;i<9;i++){
      var x=i*pleat;
      var gr=g.createLinearGradient(x,0,x+pleat,0);
      gr.addColorStop(0,"#14161a"); gr.addColorStop(0.32,"#33373f");
      gr.addColorStop(0.55,"#262a31"); gr.addColorStop(1,"#101216");
      g.fillStyle=gr; g.fillRect(x,0,pleat+1,h);
    }
    var vg=g.createLinearGradient(0,0,0,h);
    vg.addColorStop(0,"rgba(0,0,0,0.42)"); vg.addColorStop(0.18,"rgba(0,0,0,0)");
    vg.addColorStop(0.85,"rgba(0,0,0,0.08)"); vg.addColorStop(1,"rgba(0,0,0,0.5)");
    g.fillStyle=vg; g.fillRect(0,0,w,h);
    noiseOver(g,w,h,1500,["#3c414b","#0c0e11"],0.25,2);
  });
  t.wrapS=THREE.RepeatWrapping;
  return t;
}
function skirtMat(rep){
  var t=skirtTexture(); t.repeat.set(rep,1);
  return new THREE.MeshStandardMaterial({map:t,roughness:0.94,metalness:0});
}

/* 音箱网罩：冲孔钢网 + 网后喇叭轮廓 */
function grilleTexture(kind){
  var W=kind==="full"?512:768, H=kind==="full"?768:(kind==="line"?320:(kind==="sub"?580:440));
  return makeTex(W,H,function(g,w,h){
    g.fillStyle="#26282c"; g.fillRect(0,0,w,h);
    function woofer(cx,cy,r){
      g.beginPath(); g.arc(cx,cy,r,0,7); g.fillStyle="#17181b"; g.fill();
      g.beginPath(); g.arc(cx,cy,r*0.97,0,7); g.strokeStyle="#3a3d43"; g.lineWidth=r*0.07; g.stroke();
      var gr=g.createRadialGradient(cx,cy,r*0.1,cx,cy,r*0.9);
      gr.addColorStop(0,"#2b2d32"); gr.addColorStop(0.55,"#1b1c20"); gr.addColorStop(1,"#101114");
      g.beginPath(); g.arc(cx,cy,r*0.88,0,7); g.fillStyle=gr; g.fill();
      g.beginPath(); g.arc(cx,cy,r*0.34,0,7); g.fillStyle="#23252a"; g.fill();
      g.beginPath(); g.arc(cx-r*0.08,cy-r*0.1,r*0.3,0,7); g.fillStyle="rgba(255,255,255,0.06)"; g.fill();
    }
    function horn(cx,cy,hw,hh){
      g.fillStyle="#141518";
      g.beginPath();
      g.moveTo(cx-hw/2,cy-hh/2); g.lineTo(cx+hw/2,cy-hh/2);
      g.lineTo(cx+hw*0.38,cy+hh/2); g.lineTo(cx-hw*0.38,cy+hh/2);
      g.closePath(); g.fill();
      var gr=g.createRadialGradient(cx,cy,4,cx,cy,hw*0.55);
      gr.addColorStop(0,"#050607"); gr.addColorStop(0.5,"#1c1e22"); gr.addColorStop(1,"rgba(20,21,24,0)");
      g.fillStyle=gr; g.fillRect(cx-hw/2,cy-hh/2,hw,hh);
      g.beginPath(); g.arc(cx,cy,hw*0.09,0,7); g.fillStyle="#33363d"; g.fill();
    }
    if(kind==="line"){ woofer(w*0.20,h*0.52,h*0.42); woofer(w*0.80,h*0.52,h*0.42); horn(w*0.5,h*0.5,w*0.17,h*0.72); }
    else if(kind==="full"){ horn(w*0.5,h*0.17,w*0.52,h*0.24); woofer(w*0.5,h*0.65,w*0.42); }
    else if(kind!=="sub"){ woofer(w*0.36,h*0.52,h*0.44); horn(w*0.80,h*0.40,w*0.24,h*0.52); }
    /* 冲孔 */
    var s=7;
    for(var y=s/2;y<h;y+=s){
      var off=((y/s)|0)%2?s/2:0;
      for(var x=s/2+off;x<w;x+=s){
        g.beginPath(); g.arc(x,y,1.9,0,7); g.fillStyle="rgba(0,0,0,0.72)"; g.fill();
        g.beginPath(); g.arc(x,y-1.4,1.1,0,7); g.fillStyle="rgba(255,255,255,0.13)"; g.fill();
      }
    }
    g.strokeStyle="rgba(0,0,0,0.65)"; g.lineWidth=10; g.strokeRect(5,5,w-10,h-10);
  });
}

/* ================================================================
   LED 背景配色预设（作者 2026-12-18 定）
   作图时没指定图片做贴图，LED 屏默认按色系填充绚丽背景，
   不再是纯色块、也不再是旧的蓝画面。七套全是 Canvas 程序
   生成、无外部图、无文字（中间留光晕，方便后期加标题），
   每套构图不同、不是同一张图只换色：
   七套全是绚丽风（2026-12-20作者给参考图定：原六套不好看
   全换掉，绚丽就行）：粒子光带斜贯+竖向光刃+霓虹三角线+
   螺旋光晕+光斑，无具体元素无文字，纯线条色块发光、不生图。
   各套只差色系与构图侧重：红金庆典（默认）/蓝紫霓虹/
   蓝青科技（光刃最密）/绿金森系/粉紫梦幻（镭射流光）/
   橙红晚霞/绚丽电音（品红金青全开）。
   屏面优先级：texture 指定图 > color 纯色块 > theme 色系。
   ================================================================ */
var LED_THEMES={
  hongjin:{name:"红金庆典",motif:"silk",
    stops:[[0,"#3d0308"],[0.38,"#7d0a13"],[0.68,"#a8121c"],[1,"#4a050c"]],
    glow:"255,190,70",accent:"255,214,110",second:"255,110,60",
    dots:["#ffe6a8","#ffc95e","#fff3d0","#ff9a4d"]},
  lanzi:{name:"蓝紫霓虹",motif:"neon",
    stops:[[0,"#05061f"],[0.40,"#101a5e"],[0.72,"#2c1170"],[1,"#0a0630"]],
    glow:"90,140,255",accent:"64,200,255",second:"196,80,255",
    dots:["#cfe6ff","#6fd2ff","#d9a6ff","#ffffff"]},
  lanqing:{name:"蓝青科技",motif:"tech",
    stops:[[0,"#02101f"],[0.45,"#06304d"],[0.78,"#075264"],[1,"#031826"]],
    glow:"30,200,220",accent:"70,235,255",second:"40,130,255",
    dots:["#d6fbff","#5ee7ff","#8fd0ff","#ffffff"]},
  lvjin:{name:"绿金森系",motif:"forest",
    stops:[[0,"#02170f"],[0.42,"#06402a"],[0.74,"#0a5c38"],[1,"#032114"]],
    glow:"255,205,90",accent:"140,255,190",second:"255,180,70",
    dots:["#ffe9b0","#b8ffd2","#ffd76a","#ffffff"]},
  fenzi:{name:"粉紫梦幻",motif:"dream",
    stops:[[0,"#1c0733"],[0.40,"#4a1470"],[0.72,"#8a2a7d"],[1,"#2a0a45"]],
    glow:"255,130,200",accent:"255,180,225",second:"150,110,255",
    dots:["#ffe3f2","#ffb3dd","#d9c2ff","#ffffff"]},
  chenghong:{name:"橙红晚霞",motif:"sunset",
    stops:[[0,"#2b0a33"],[0.34,"#7d1a3d"],[0.62,"#c73a24"],[0.84,"#f07a1e"],[1,"#f9a826"]],
    glow:"255,180,70",accent:"255,214,120",second:"255,110,70",
    dots:["#ffe9bd","#ffc46b","#fff3d0","#ff9a6b"]},
  dianyin:{name:"绚丽电音",motif:"dianyin",
    stops:[[0,"#0a0218"],[0.35,"#1c0533"],[0.65,"#12082e"],[1,"#050214"]],
    glow:"255,70,200",accent:"60,210,255",second:"255,170,40",
    dots:["#ffd7f4","#ff7ad9","#8fe3ff","#ffd76a","#ffffff"]}
};
var LED_THEME_KEYS=["hongjin","lanzi","lanqing","lvjin","fenzi","chenghong","dianyin"];
var LED_THEME_ALIASES={"红金":"hongjin","红金庆典":"hongjin","redgold":"hongjin","red-gold":"hongjin","blue-violet":"lanzi","blue-cyan":"lanqing","green-gold":"lvjin","pink-violet":"fenzi","orange-red":"chenghong",
  "蓝紫":"lanzi","蓝紫霓虹":"lanzi","霓虹":"lanzi","neon":"lanzi",
  "蓝青":"lanqing","蓝青科技":"lanqing","科技":"lanqing","tech":"lanqing",
  "绿金":"lvjin","绿金森系":"lvjin","森系":"lvjin","forest":"lvjin",
  "粉紫":"fenzi","粉紫梦幻":"fenzi","梦幻":"fenzi","dream":"fenzi",
  "橙红":"chenghong","橙红晚霞":"chenghong","晚霞":"chenghong","sunset":"chenghong",
  "电音":"dianyin","绚丽电音":"dianyin","dianyin":"dianyin","edm":"dianyin"};
function ledThemeKey(t){
  if(!t) return "hongjin";                 /* 没指定色系默认红金 */
  t=String(t);
  return LED_THEMES[t]?t:(LED_THEME_ALIASES[t]||"hongjin");
}
function ledThemeName(t){ return LED_THEMES[ledThemeKey(t)].name; }

function _ledDrawTheme(g,w,h,key){
  var T=LED_THEMES[key], u=Math.min(w,h), cx=w/2, sc=Math.max(0.55,u/700);
  var seed=20261218+LED_THEME_KEYS.indexOf(key)*7919;
  function R(){                            /* 定种子：同一色系每次生成同一张 */
    seed|=0; seed=seed+0x6D2B79F5|0;
    var t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
  }
  function rgba(rgb,a){ return "rgba("+rgb+","+a+")"; }
  function glow(x,y,r,rgb,a){
    var gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,rgba(rgb,a)); gr.addColorStop(0.45,rgba(rgb,a*0.42));
    gr.addColorStop(1,rgba(rgb,0));
    g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2);
  }
  function ellipseGlow(x,y,rx,ry,rgb,a){
    g.save(); g.translate(x,y); g.scale(1,ry/rx);
    var gr=g.createRadialGradient(0,0,0,0,0,rx);
    gr.addColorStop(0,rgba(rgb,a)); gr.addColorStop(0.55,rgba(rgb,a*0.45));
    gr.addColorStop(1,rgba(rgb,0));
    g.fillStyle=gr; g.fillRect(-rx,-rx,rx*2,rx*2); g.restore();
  }
  function smoothPath(pts){
    g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
    for(var i=1;i<pts.length-1;i++)
      g.quadraticCurveTo(pts[i][0],pts[i][1],
        (pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);
    g.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);
  }
  function ribbon(pts,width,rgb,a){        /* 发光光带：宽晕+亮芯 */
    g.save(); g.globalCompositeOperation="lighter";
    g.lineCap="round"; g.lineJoin="round";
    [[width*5.5,a*0.09],[width*2.8,a*0.18],[width*1.25,a*0.5],
     [Math.max(1.2,width*0.42),a]].forEach(function(p){
      smoothPath(pts); g.strokeStyle=rgba(rgb,p[1]); g.lineWidth=p[0]; g.stroke();
    });
    g.restore();
  }
  function softBand(pts,width,rgb,a){      /* 极光式宽光带，无硬芯 */
    g.save(); g.globalCompositeOperation="lighter";
    g.lineCap="round"; g.lineJoin="round";
    for(var i=5;i>=1;i--){
      smoothPath(pts);
      g.strokeStyle=rgba(rgb,a*(1.15-i*0.16)); g.lineWidth=width*i/2.2; g.stroke();
    }
    g.restore();
  }
  function wavePts(yBase,amp,phase,freq){
    var pts=[];
    for(var i=0;i<=10;i++)
      pts.push([-w*0.06+i*w*0.112,
        yBase+Math.sin(phase+i*freq)*amp+Math.sin(phase*1.7+i*0.63)*amp*0.45]);
    return pts;
  }
  function fillWave(pts,fill){
    smoothPath(pts);
    g.lineTo(w*1.06,h*1.04); g.lineTo(-w*0.06,h*1.04); g.closePath();
    g.fillStyle=fill; g.fill();
  }
  function ring(x,y,r,rgb,a,lw,dash,a0,a1){
    g.save(); g.globalCompositeOperation="lighter";
    if(dash) g.setLineDash(dash);
    [[lw*4.5,a*0.16],[lw,a]].forEach(function(p){
      g.beginPath(); g.arc(x,y,r,a0||0,a1===undefined?Math.PI*2:a1);
      g.strokeStyle=rgba(rgb,p[1]); g.lineWidth=p[0]; g.stroke();
    });
    g.restore();
  }
  function rays(x,y,r,rgb,a,n,a0,a1){      /* 放射光芒，越远越淡 */
    var gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,rgba(rgb,a)); gr.addColorStop(1,rgba(rgb,0));
    g.save(); g.globalCompositeOperation="lighter"; g.fillStyle=gr;
    var step=(a1-a0)/n;
    for(var i=0;i<n;i+=2){
      g.beginPath(); g.moveTo(x,y);
      g.arc(x,y,r,a0+i*step,a0+(i+1)*step); g.closePath(); g.fill();
    }
    g.restore();
  }
  function particles(n,yMax){
    g.save(); g.globalCompositeOperation="lighter";
    for(var i=0;i<n;i++){
      var x=R()*w, y=Math.pow(R(),0.88)*(yMax||h), r=(0.7+R()*2.1)*sc;
      g.globalAlpha=0.22+R()*0.78;
      g.fillStyle=T.dots[(R()*T.dots.length)|0];
      g.beginPath(); g.arc(x,y,r,0,7); g.fill();
      if(R()<0.10){ g.globalAlpha=0.16; g.beginPath(); g.arc(x,y,r*4.2,0,7); g.fill(); }
    }
    g.restore(); g.globalAlpha=1;
  }
  function bokeh(n,rMax,a){
    var cols=[T.glow,T.accent,T.second];
    g.save(); g.globalCompositeOperation="lighter";
    for(var i=0;i<n;i++){
      var x=R()*w, y=R()*h, r=(7+Math.pow(R(),1.7)*rMax)*sc, rgb=cols[(R()*3)|0];
      if(R()<0.42){
        g.beginPath(); g.arc(x,y,r,0,7);
        g.strokeStyle=rgba(rgb,a*(0.5+R()*0.8)); g.lineWidth=1.4*sc; g.stroke();
        g.fillStyle=rgba(rgb,a*0.22); g.fill();
      }else glow(x,y,r,rgb,a*(0.5+R()*0.9));
    }
    g.restore();
  }
  function sparkles(n,yMax){
    g.save(); g.globalCompositeOperation="lighter";
    for(var i=0;i<n;i++){
      var x=R()*w, y=R()*(yMax||h), s=(6+R()*17)*sc;
      g.globalAlpha=0.35+R()*0.65; g.fillStyle=T.dots[(R()*T.dots.length)|0];
      g.beginPath();
      g.moveTo(x,y-s); g.quadraticCurveTo(x,y,x+s,y);
      g.quadraticCurveTo(x,y,x,y+s); g.quadraticCurveTo(x,y,x-s,y);
      g.quadraticCurveTo(x,y,x,y-s); g.fill();
    }
    g.restore(); g.globalAlpha=1;
  }

  /* ===== 绚丽工具（2026-12-20 作者：原六套不好看全换掉，绚丽就行；
     参考图=竖向光刃+粒子光带+霓虹线+螺旋光晕，纯线条色块发光） ===== */
  function blades(n,cols,tilt,yBase){      /* 竖向光刃：细长发光梭形+内嵌光点 */
    g.save(); g.globalCompositeOperation="lighter";
    for(var i=0;i<n;i++){
      var x=R()*w, bh=h*(0.18+Math.pow(R(),1.4)*0.62), bw=(5+R()*15)*sc;
      var by=(yBase===undefined?h*1.02:yBase)+R()*h*0.04;
      var rgb=cols[(R()*cols.length)|0], a=0.25+R()*0.65;
      g.save(); g.translate(x,by); g.rotate(tilt+(R()-0.5)*0.14);
      var gr=g.createLinearGradient(0,0,0,-bh);
      gr.addColorStop(0,rgba(rgb,a)); gr.addColorStop(0.55,rgba(rgb,a*0.55));
      gr.addColorStop(1,rgba(rgb,0));
      g.fillStyle=gr;
      g.beginPath();
      g.moveTo(-bw/2,0);
      g.quadraticCurveTo(-bw*0.42,-bh*0.62,0,-bh);
      g.quadraticCurveTo(bw*0.42,-bh*0.62,bw/2,0);
      g.closePath(); g.fill();
      g.fillStyle=rgba("255,255,255",a*0.5);
      g.beginPath();
      g.moveTo(-bw*0.10,0);
      g.quadraticCurveTo(-bw*0.08,-bh*0.6,0,-bh*0.92);
      g.quadraticCurveTo(bw*0.08,-bh*0.6,bw*0.10,0);
      g.closePath(); g.fill();
      var dn=3+(R()*6|0);
      for(var d=0;d<dn;d++){
        g.globalAlpha=0.35+R()*0.65;
        g.fillStyle=R()<0.5?"#ffffff":rgba(rgb,1);
        g.beginPath();
        g.arc((R()-0.5)*bw*0.5,-bh*(0.08+R()*0.8),(0.8+R()*2.2)*sc,0,7);
        g.fill();
      }
      g.restore(); g.globalAlpha=1;
    }
    g.restore();
  }
  function flowRibbons(list){              /* 斜贯粒子光带：宽晕+亮芯+沿带粒子 */
    list.forEach(function(L){
      var pts=[];
      for(var i=0;i<=10;i++)
        pts.push([-w*0.06+i*w*0.112,
          h*L[0]-i*h*(L[5]||0.04)+Math.sin(L[2]+i*0.95)*h*L[1]]);
      softBand(pts,h*0.055,L[3],0.30);
      ribbon(pts,L[4]*sc,L[3],0.92);
      g.save(); g.globalCompositeOperation="lighter";
      for(var p2=0;p2<140;p2++){
        var t=R(), seg=Math.min(9,(t*10)|0), ft=t*10-seg;
        var px=pts[seg][0]+(pts[seg+1][0]-pts[seg][0])*ft;
        var py=pts[seg][1]+(pts[seg+1][1]-pts[seg][1])*ft+(R()+R()-1)*h*0.045;
        g.globalAlpha=0.25+R()*0.75;
        g.fillStyle=R()<0.4?"#ffffff":rgba(L[3],1);
        g.beginPath(); g.arc(px,py,(0.7+R()*1.9)*sc,0,7); g.fill();
      }
      g.restore(); g.globalAlpha=1;
    });
  }
  function spiralGlow(sx,sy,maxR,cols){    /* 螺旋光晕+沿线粒子 */
    g.save(); g.globalCompositeOperation="lighter"; g.lineCap="round";
    for(var pass=0;pass<3;pass++){
      g.beginPath();
      for(var a=0;a<=Math.PI*5.2;a+=0.08){
        var rr=maxR*(a/(Math.PI*5.2));
        var px=sx+Math.cos(a+1.2)*rr, py=sy+Math.sin(a+1.2)*rr*0.82;
        if(a===0) g.moveTo(px,py); else g.lineTo(px,py);
      }
      g.strokeStyle=rgba(cols[Math.min(pass,cols.length-1)],pass===2?0.75:0.16);
      g.lineWidth=(pass===2?2.4:9-pass*3)*sc; g.stroke();
    }
    for(var d2=0;d2<120;d2++){
      var a2=R()*Math.PI*5.2, rr2=maxR*(a2/(Math.PI*5.2))*(0.9+R()*0.25);
      g.globalAlpha=0.3+R()*0.7;
      g.fillStyle=T.dots[(R()*T.dots.length)|0];
      g.beginPath();
      g.arc(sx+Math.cos(a2+1.2)*rr2,sy+Math.sin(a2+1.2)*rr2*0.82,
            (0.8+R()*2.0)*sc,0,7);
      g.fill();
    }
    g.restore(); g.globalAlpha=1;
    glow(sx,sy,maxR*0.45,cols[cols.length-1],0.5);
  }
  function triLines(c1,c2){                /* 左右霓虹三角线透视排布 */
    g.save(); g.globalCompositeOperation="lighter"; g.lineJoin="round";
    for(var ti=0;ti<5;ti++){
      var tw2=w*(0.10+ti*0.055), th2=h*(0.34+ti*0.13);
      var lx=w*0.015+ti*w*0.052, rx2=w*0.985-ti*w*0.052;
      [[lx,1,c1],[rx2,-1,c2]].forEach(function(S){
        g.beginPath();
        g.moveTo(S[0],h*0.94);
        g.lineTo(S[0]+S[1]*tw2,h*0.94-th2);
        g.lineTo(S[0]+S[1]*tw2*1.9,h*0.94);
        g.strokeStyle=rgba(S[2],0.55-ti*0.07); g.lineWidth=2.2*sc; g.stroke();
        g.strokeStyle=rgba(S[2],0.13); g.lineWidth=7*sc; g.stroke();
      });
    }
    g.restore();
  }
  function floorLines(c1,c2){              /* 底部反光横线 */
    g.save(); g.globalCompositeOperation="lighter";
    for(var hl=0;hl<7;hl++){
      var hy=h*(0.86+hl*0.02);
      var hg=g.createLinearGradient(0,0,w,0);
      hg.addColorStop(0,rgba(c1,0));
      hg.addColorStop(0.5,rgba(hl%2?c2:c1,0.35-hl*0.04));
      hg.addColorStop(1,rgba(c2,0));
      g.fillStyle=hg; g.fillRect(w*0.08,hy,w*0.84,1.6*sc);
    }
    g.restore();
  }

  var dotN=Math.min(520,Math.round(w*h/3200));

  /* 底色渐变：晚霞竖向天幕，其余斜向 */
  var gr=T.motif==="sunset"?g.createLinearGradient(0,0,0,h)
                           :g.createLinearGradient(0,0,w,h);
  T.stops.forEach(function(s){ gr.addColorStop(s[0],s[1]); });
  g.fillStyle=gr; g.fillRect(0,0,w,h);

  if(T.motif==="silk"){                    /* 红金庆典·绚丽版 */
    glow(w*0.14,h*0.90,u*0.85,"255,60,40",0.50);
    glow(w*0.88,h*0.10,u*0.80,"255,170,40",0.48);
    glow(cx,h*0.46,u*0.75,"255,120,40",0.36);
    rays(cx,h*0.52,Math.max(w,h)*0.75,T.glow,0.13,40,0,Math.PI*2);
    flowRibbons([[0.76,0.10,0.6,"255,80,50",3.4],[0.60,0.09,2.4,"255,190,60",2.9],
                 [0.90,0.07,4.1,"255,140,40",2.4],[0.46,0.08,1.3,"255,90,90",2.0]]);
    blades(46,["255,170,60","255,90,50","255,215,120"],0.10);
    spiralGlow(w*0.78,h*0.30,u*0.30,["255,120,50","255,180,60","255,230,160"]);
    bokeh(24,36,0.22); particles(dotN); sparkles(32);
  }
  else if(T.motif==="neon"){               /* 蓝紫霓虹·绚丽版 */
    glow(w*0.14,h*0.88,u*0.85,"150,60,255",0.48);
    glow(w*0.90,h*0.12,u*0.78,"50,170,255",0.44);
    glow(cx,h*0.48,u*0.72,"90,90,255",0.36);
    triLines("60,200,255","190,80,255");
    flowRibbons([[0.74,0.10,1.1,"170,80,255",3.2],[0.58,0.09,3.0,"60,190,255",2.8],
                 [0.88,0.07,5.0,"255,80,220",2.3]]);
    blades(40,["90,160,255","190,90,255","70,225,255"],0.12);
    spiralGlow(w*0.26,h*0.30,u*0.28,["190,80,255","90,140,255","120,235,255"]);
    floorLines("60,200,255","190,80,255");
    bokeh(22,34,0.20); particles(dotN); sparkles(28);
  }
  else if(T.motif==="tech"){               /* 蓝青科技·绚丽版（参考图光刃） */
    glow(w*0.10,h*0.08,u*0.80,"30,120,220",0.42);
    glow(w*0.90,h*0.92,u*0.85,"150,50,220",0.46);
    glow(cx,h*0.55,u*0.70,"30,190,230",0.34);
    blades(85,["60,220,255","90,140,255","200,70,255","255,70,200"],0.16);
    blades(30,["160,240,255","255,120,230"],0.16,h*0.72);
    flowRibbons([[0.34,0.07,0.9,"60,210,255",2.4,0.02],
                 [0.50,0.08,2.8,"170,90,255",2.0,0.02]]);
    bokeh(18,30,0.18); particles(dotN); sparkles(24);
  }
  else if(T.motif==="forest"){             /* 绿金森系·绚丽版 */
    glow(w*0.12,h*0.90,u*0.85,"20,200,130",0.44);
    glow(w*0.88,h*0.10,u*0.80,"255,190,60",0.46);
    glow(cx,h*0.48,u*0.72,"60,220,150",0.32);
    flowRibbons([[0.76,0.10,0.8,"50,230,150",3.3],[0.60,0.09,2.6,"255,200,70",2.8],
                 [0.90,0.07,4.4,"120,255,190",2.3],[0.45,0.08,1.5,"255,170,60",1.9]]);
    blades(48,["80,240,170","255,205,90","160,255,210"],0.10);
    spiralGlow(w*0.24,h*0.30,u*0.28,["50,220,140","170,240,120","255,220,130"]);
    bokeh(24,36,0.22); particles(dotN); sparkles(30);
  }
  else if(T.motif==="dream"){              /* 粉紫梦幻·绚丽版（镭射流光） */
    glow(w*0.16,h*0.14,u*0.85,"255,150,220",0.46);
    glow(w*0.88,h*0.86,u*0.85,"110,140,255",0.46);
    glow(cx,h*0.50,u*0.80,"200,120,255",0.36);
    softBand([[-w*0.06,h*0.78],[w*0.24,h*0.42],[w*0.52,h*0.66],
              [w*0.80,h*0.34],[w*1.06,h*0.52]],u*0.11,"255,150,225",0.34);
    softBand([[-w*0.06,h*0.92],[w*0.26,h*0.58],[w*0.54,h*0.82],
              [w*0.82,h*0.50],[w*1.06,h*0.68]],u*0.10,"120,180,255",0.34);
    softBand([[-w*0.06,h*0.60],[w*0.22,h*0.28],[w*0.50,h*0.50],
              [w*0.78,h*0.20],[w*1.06,h*0.38]],u*0.085,"170,120,255",0.30);
    flowRibbons([[0.70,0.09,1.0,"255,170,230",2.8],[0.54,0.08,3.2,"140,210,255",2.4],
                 [0.86,0.07,5.1,"210,150,255",2.1]]);
    blades(34,["255,180,235","150,200,255","215,170,255"],0.08);
    bokeh(30,42,0.24); particles(dotN); sparkles(36);
  }
  else if(T.motif==="sunset"){             /* 橙红晚霞·绚丽版 */
    glow(w*0.12,h*0.12,u*0.80,"200,60,160",0.42);
    glow(w*0.88,h*0.88,u*0.88,"255,130,30",0.50);
    glow(cx,h*0.52,u*0.78,"255,110,50",0.38);
    flowRibbons([[0.78,0.10,0.5,"255,110,40",3.5],[0.62,0.09,2.2,"255,60,130",3.0],
                 [0.92,0.07,4.0,"255,180,60",2.5],[0.47,0.08,1.2,"220,70,200",2.0]]);
    blades(50,["255,150,60","255,80,120","255,205,110"],0.11);
    spiralGlow(w*0.76,h*0.28,u*0.30,["255,80,130","255,140,50","255,220,150"]);
    bokeh(24,36,0.22); particles(dotN); sparkles(30);
  }
  else if(T.motif==="dianyin"){            /* 绚丽电音 */
    glow(w*0.16,h*0.88,u*0.85,"255,40,180",0.50);
    glow(w*0.88,h*0.10,u*0.80,"255,150,30",0.46);
    glow(w*0.92,h*0.90,u*0.75,"30,170,255",0.44);
    glow(w*0.08,h*0.10,u*0.65,"90,60,255",0.40);
    glow(cx,h*0.50,u*0.70,"200,60,255",0.34);
    triLines("60,200,255","255,60,220");
    spiralGlow(w*0.70,h*0.34,u*0.34,["255,70,200","190,80,255","60,230,255"]);
    flowRibbons([[0.78,0.10,0.6,"255,50,190",3.4],[0.62,0.09,2.4,"255,170,40",2.8],
                 [0.90,0.07,4.1,"50,200,255",2.4],[0.48,0.08,1.3,"170,90,255",2.0]]);
    blades(36,["255,90,210","80,210,255","255,190,80"],0.12);
    floorLines("60,200,255","255,60,220");
    bokeh(26,38,0.22); particles(dotN); sparkles(34);
  }

  /* 暗角：四边压暗，画面往中间收 */
  var vg=g.createRadialGradient(cx,h*0.5,u*0.42,cx,h*0.5,Math.max(w,h)*0.78);
  vg.addColorStop(0,"rgba(0,0,0,0)"); vg.addColorStop(1,"rgba(0,0,0,0.42)");
  g.fillStyle=vg; g.fillRect(0,0,w,h);
}

var _ledTexCache={};
function ledThemeTex(W,H,theme,seams){
  var key=ledThemeKey(theme), ck=key+"|"+W+"x"+H+"|"+(seams===false?0:1);
  if(_ledTexCache[ck]) return _ledTexCache[ck];
  var scale=Math.min(256,2048/Math.max(W,H));
  var tex=makeTex(Math.max(128,Math.round(W*scale)),
                  Math.max(128,Math.round(H*scale)),function(g,w,h){
    _ledDrawTheme(g,w,h,key);
    if(seams!==false){                     /* 500×500 箱体拼接缝：细淡 */
      g.strokeStyle="rgba(0,0,10,0.16)"; g.lineWidth=1;
      for(var x=0;x<=W*2+0.01;x++){
        g.beginPath(); g.moveTo(x*w/(W*2),0); g.lineTo(x*w/(W*2),h); g.stroke();
      }
      for(var y=0;y<=H*2+0.01;y++){
        g.beginPath(); g.moveTo(0,y*h/(H*2)); g.lineTo(w,y*h/(H*2)); g.stroke();
      }
    }
  });
  _ledTexCache[ck]=tex;
  return tex;
}
/* LED 箱体背面 */
var ledBackTex=makeTex(1536,768,function(g,w,h){
  g.fillStyle="#2b2e33"; g.fillRect(0,0,w,h);
  var cw=w/12, ch=h/6;
  for(var i=0;i<12;i++) for(var j=0;j<6;j++){
    var x=i*cw, y=j*ch;
    g.fillStyle=(i+j)%2?"#30343a":"#2d3137"; g.fillRect(x+1,y+1,cw-2,ch-2);
    g.strokeStyle="rgba(0,0,0,0.28)"; g.lineWidth=1.5; g.strokeRect(x+1,y+1,cw-2,ch-2);
    g.strokeStyle="#22252b"; g.lineWidth=7;
    g.strokeRect(x+cw*0.16,y+ch*0.16,cw*0.68,ch*0.68);
    g.fillStyle="#1d2025"; g.fillRect(x+cw*0.36,y+ch*0.34,cw*0.28,ch*0.32);
    g.fillStyle="#15171b";
    for(var k=0;k<5;k++) g.fillRect(x+cw*0.40,y+ch*(0.40+k*0.055),cw*0.20,4);
    g.beginPath(); g.arc(x+cw*0.5,y+ch*0.13,7,0,7); g.fillStyle="#454b54"; g.fill();
    g.fillStyle="#c8451c"; g.beginPath(); g.arc(x+cw*0.82,y+ch*0.84,6,0,7); g.fill();
    g.fillStyle="#3f7d4e"; g.beginPath(); g.arc(x+cw*0.70,y+ch*0.84,6,0,7); g.fill();
  }
});

/* ---------- 材质 ---------- */
var M={
  galv:     new THREE.MeshStandardMaterial({color:0xb4b9be,metalness:0.82,roughness:0.42}),
  galvDark: new THREE.MeshStandardMaterial({color:0x8d939a,metalness:0.8, roughness:0.5}),
  iron:     new THREE.MeshStandardMaterial({color:0x2c3034,metalness:0.55,roughness:0.52}),
  ironEdge: new THREE.MeshStandardMaterial({color:0x3a3f45,metalness:0.6, roughness:0.45}),
  alu:      new THREE.MeshStandardMaterial({color:0xc4c9cf,metalness:0.9,roughness:0.3}),
  aluBrace: new THREE.MeshStandardMaterial({color:0xc9ccd0,metalness:0.95,roughness:0.3}),
  plastic:  new THREE.MeshStandardMaterial({color:0x1d1f23,metalness:0.15,roughness:0.6}),
  plastic2: new THREE.MeshStandardMaterial({color:0x282b30,metalness:0.2, roughness:0.52}),
  blackMetal:new THREE.MeshStandardMaterial({color:0x26292e,metalness:0.65,roughness:0.42}),
  rubber:   new THREE.MeshStandardMaterial({color:0x141518,metalness:0,   roughness:0.92}),
  cab:      new THREE.MeshStandardMaterial({color:0x212327,metalness:0.05,roughness:0.82}),
  cabDark:  new THREE.MeshStandardMaterial({color:0x17181c,metalness:0.05,roughness:0.9}),
  chrome:   new THREE.MeshStandardMaterial({color:0xe8ebee,metalness:1,   roughness:0.14}),
  steel:    new THREE.MeshStandardMaterial({color:0x6b7178,metalness:0.9, roughness:0.35}),
  wood:     new THREE.MeshStandardMaterial({color:0x9a6f45,metalness:0,   roughness:0.85}),
  bag:      new THREE.MeshStandardMaterial({color:0x33373d,metalness:0,   roughness:0.96}),
  orange:   new THREE.MeshStandardMaterial({color:0xd9520f,metalness:0.2, roughness:0.5}),
  dim:      new THREE.MeshBasicMaterial({color:0xe05a12}),
  hole:     new THREE.MeshBasicMaterial({color:0x0b0c0e}),
  carpet:   new THREE.MeshStandardMaterial({map:carpetTex,roughness:0.97,metalness:0}),
  carpetSide:new THREE.MeshStandardMaterial({color:0x6d141a,roughness:0.95,metalness:0}),
  greyCarpet:new THREE.MeshStandardMaterial({map:greyCarpetTex,roughness:0.97,metalness:0})
};

/* ---------- 全局效果开关 ----------
   定版：以后每张 3D 图都要有开关关闭效果。光束、辉光、灯珠
   亮面、粒子、烟雾、彩纸和特效动画统一在这里登记；关闭时只
   隐藏效果并把镜头/灯珠换回未点亮材质，模型、LED 画面和尺寸
   标注保留。再点恢复调用前的原状态；组件本身 on:false 建出来的
   效果不存在，不会被全局开关误打开。 */
var _ebEffectsOn=true;
/* 材质与动画函数不能直接存 userData：THREE 的 clone() 会把
   userData 过一遍 JSON，材质对象会被压成普通对象、函数会丢，
   克隆出来的件一按效果开关就坏（2026-12-18 签约仪式场景实测）。
   改存字符串 id，真正的材质/函数放注册表，克隆后按 id 查回。 */
var _ebMatReg={}, _ebTickReg={}, _ebRegSeq=0;
function _ebMarkEffect(obj){
  if(obj){ obj.userData.ebEffect=true; obj.visible=_ebEffectsOn; }
  return obj;
}
function _ebEffectMaterial(mesh,offMaterial){
  var id="ebm"+(++_ebRegSeq);
  _ebMatReg[id]={on:mesh.material,off:offMaterial};
  mesh.userData.ebEffectMaterial=id;
  if(!_ebEffectsOn) mesh.material=offMaterial;
  return mesh;
}
function _ebSetEffects(root,on){
  _ebEffectsOn=on===undefined?!_ebEffectsOn:!!on;
  if(root&&root.traverse) root.traverse(function(n){
    if(!n.userData) return;
    if(n.userData.ebEffect) n.visible=_ebEffectsOn;
    var em=n.userData.ebEffectMaterial;
    if(em){
      var pair=(typeof em==="string")?_ebMatReg[em]:em;
      if(pair&&pair.on&&pair.off)
        n.material=_ebEffectsOn?pair.on:pair.off;
    }
  });
  return _ebEffectsOn;
}

/* ---------- 几何小工具 ---------- */
function put(parent,geo,mat,x,y,z,rx,ry,rz){
  var m=new THREE.Mesh(geo,mat);
  m.position.set(x||0,y||0,z||0);
  if(rx||ry||rz) m.rotation.set(rx||0,ry||0,rz||0);
  m.castShadow=true; m.receiveShadow=true;
  parent.add(m); return m;
}
function box(parent,w,h,d,mat,x,y,z,rx,ry,rz){
  return put(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z,rx,ry,rz);
}
function rbox(parent,w,h,d,r,mat,x,y,z,rx,ry,rz){
  return put(parent,new THREE.RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z,rx,ry,rz);
}
function cyl(parent,r,h,mat,x,y,z,rx,ry,rz,seg){
  return put(parent,new THREE.CylinderGeometry(r,r,h,seg||20),mat,x,y,z,rx,ry,rz);
}
var _up=V(0,1,0);
function orient(mesh,p1,p2){
  var d=p2.clone().sub(p1), len=d.length();
  mesh.position.copy(p1).addScaledVector(d,0.5);
  mesh.quaternion.setFromUnitVectors(_up,d.normalize());
  return len;
}
function tube(parent,p1,p2,r,mat,seg){
  var len=p1.distanceTo(p2);
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg||14),mat);
  m.castShadow=true; m.receiveShadow=true;
  orient(m,p1,p2); parent.add(m); return m;
}
function squareBar(parent,p1,p2,t,mat){
  var len=p1.distanceTo(p2);
  var m=new THREE.Mesh(new THREE.BoxGeometry(t,len,t),mat);
  m.castShadow=true; m.receiveShadow=true;
  orient(m,p1,p2); parent.add(m); return m;
}
function cable(parent,pts,r,mat){
  var curve=new THREE.CatmullRomCurve3(pts);
  var m=new THREE.Mesh(new THREE.TubeGeometry(curve,40,r||0.008,8),mat||M.rubber);
  m.castShadow=true; parent.add(m); return m;
}

/* ---------- 尺寸标注线 ---------- */
function dimLabel(text,h){
  var fs=46, pad=26;
  var c=document.createElement("canvas");
  var g=c.getContext("2d");
  g.font="700 "+fs+"px 'PingFang SC','Microsoft YaHei',sans-serif";
  var tw=g.measureText(text).width;
  c.width=Math.ceil(tw+pad*2); c.height=78;
  g=c.getContext("2d");
  g.fillStyle="rgba(17,20,26,0.92)";
  g.beginPath();
  if(g.roundRect) g.roundRect(2,6,c.width-4,66,16); else g.rect(2,6,c.width-4,66);
  g.fill();
  g.strokeStyle="#e05a12"; g.lineWidth=3; g.stroke();
  g.font="700 "+fs+"px 'PingFang SC','Microsoft YaHei',sans-serif";
  g.textAlign="center"; g.textBaseline="middle"; g.fillStyle="#ffffff";
  g.fillText(text,c.width/2,41);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  sp.scale.set(h*c.width/c.height,h,1);
  sp.renderOrder=20;
  return sp;
}
/* p1→p2 标注线，tick 为端部短线方向向量，labelOff 为文字偏移 */
function dim(parent,p1,p2,text,h,tick,labelOff){
  var g=new THREE.Group(); g.userData.ebAnnotation=true; parent.add(g);
  var r=Math.max(h*0.035,0.004);
  var line=tube(g,p1,p2,r,M.dim,6); line.castShadow=false;
  [p1,p2].forEach(function(p){
    var a=p.clone().addScaledVector(tick,-0.5), b=p.clone().addScaledVector(tick,0.5);
    var t=tube(g,a,b,r,M.dim,6); t.castShadow=false;
    var s=put(g,new THREE.SphereGeometry(r*2.1,10,8),M.dim,p.x,p.y,p.z); s.castShadow=false;
  });
  var sp=dimLabel(text,h);
  sp.position.copy(p1).add(p2).multiplyScalar(0.5).add(labelOff||V(0,h*0.75,0));
  g.add(sp);
  return g;
}

/* ================================================================
   素材 1 · 雷亚架（Layher 圆盘式）
   镀锌钢管 Ø48，立杆每 0.5m 一片八孔圆盘，横杆带铸钢头+插销，
   斜拉杆 Ø38，可调底座（底板+丝杆+调节螺母）。杆件模块 2m。
   ================================================================ */
function layherBase(parent,x,z){
  box(parent,0.15,0.008,0.15,M.galvDark,x,0.004,z);
  cyl(parent,0.019,0.22,M.galvDark,x,0.11,z);
  var nut=cyl(parent,0.037,0.04,M.steel,x,0.15,z,0,0,0,6);
  tube(parent,V(x-0.09,0.15,z),V(x+0.09,0.15,z),0.007,M.steel,8);
  return nut;
}
function layherStandard(parent,x,z,height){
  layherBase(parent,x,z);
  tube(parent,V(x,0.1,z),V(x,height,z),0.024,M.galv,16);
  for(var y=0.25;y<height-0.05;y+=0.5){
    cyl(parent,0.062,0.009,M.galvDark,x,y,z,0,0,0,20);
  }
  for(var j=2;j<height;j+=2){           /* 2m 立杆对接套筒 */
    cyl(parent,0.028,0.2,M.galvDark,x,j,z,0,0,0,16);
    cyl(parent,0.006,0.075,M.steel,x,j,z,Math.PI/2,0,0,8);
  }
  cyl(parent,0.02,0.1,M.galvDark,x,height+0.03,z,0,0,0,12); /* 顶部插芯 */
}
function layherLedger(parent,p1,p2){
  var d=p2.clone().sub(p1), len=d.length(); d.normalize();
  tube(parent,p1.clone().addScaledVector(d,0.07),p2.clone().addScaledVector(d,-0.07),0.024,M.galv,14);
  [p1,p2].forEach(function(p,i){
    var s=i?-1:1;
    var head=p.clone().addScaledVector(d,s*0.045);
    var h=box(parent,0.055,0.1,0.055,M.galvDark,head.x,head.y,head.z);
    h.rotation.y=Math.atan2(d.x,d.z);
    var wp=p.clone().addScaledVector(d,s*0.045);
    box(parent,0.012,0.13,0.035,M.steel,wp.x,wp.y+0.02,wp.z,0,Math.atan2(d.x,d.z),0); /* 插销 */
  });
}
function layherDiagonal(parent,p1,p2){
  var d=p2.clone().sub(p1).normalize();
  tube(parent,p1.clone().addScaledVector(d,0.09),p2.clone().addScaledVector(d,-0.09),0.019,M.galv,12);
  [p1,p2].forEach(function(p){
    box(parent,0.03,0.11,0.07,M.galvDark,p.x,p.y,p.z);
    cyl(parent,0.011,0.09,M.steel,p.x,p.y,p.z,Math.PI/2,0,0,10);
  });
}
function sandbag(parent,x,y,z,ry){
  var b=rbox(parent,0.56,0.15,0.27,0.06,M.bag,x,y,z,0,ry||0,0);
  var t=put(parent,new THREE.TorusGeometry(0.07,0.011,8,16,Math.PI),M.rubber,x,y+0.07,z,0,ry||0,0);
  t.scale.y=0.7;
  return b;
}

function buildLayherSingle(){
  var g=new THREE.Group();
  var X=[-1,1], Z=[-1,1];
  X.forEach(function(x){ Z.forEach(function(z){ layherStandard(g,x,z,2); }); });
  [0.25,1.75].forEach(function(y){
    layherLedger(g,V(-1,y,1),V(1,y,1));
    layherLedger(g,V(-1,y,-1),V(1,y,-1));
    layherLedger(g,V(-1,y,-1),V(-1,y,1));
    layherLedger(g,V(1,y,-1),V(1,y,1));
  });
  layherDiagonal(g,V(-1,0.25,1),V(1,1.75,1));
  layherDiagonal(g,V(1,0.25,-1),V(-1,1.75,-1));
  layherDiagonal(g,V(-1,0.25,-1),V(-1,1.75,1));
  layherDiagonal(g,V(1,0.25,1),V(1,1.75,-1));
  /* 顶部两块钢脚手板 */
  [-0.51,0.51].forEach(function(z){
    var p=box(g,1.96,0.045,0.94,M.galvDark,0,1.80,z);
    p.material=new THREE.MeshStandardMaterial({color:0x9aa0a7,metalness:0.75,roughness:0.55});
    for(var i=-4;i<=4;i++) box(g,0.05,0.012,0.86,M.steel,i*0.21,1.828,z);
  });
  dim(g,V(-1,0.02,1.55),V(1,0.02,1.55),"2.0 m",0.17,V(0,0.14,0));
  dim(g,V(1.55,0.02,-1),V(1.55,0.02,1),"2.0 m",0.17,V(0,0.14,0));
  dim(g,V(-1.5,0,-1),V(-1.5,2,-1),"高 2.0 m",0.17,V(0.14,0,0),V(-0.1,0,0));
  return {group:g,target:V(0,0.95,0),dist:6.4,
    name:"雷亚架 · 单跨框架", dims:"2.0 × 2.0 × 2.0 m",
    sub:"2 米杆件一个模块：4 根立杆、横杆、四面斜拉，顶部铺钢脚手板。通用框架支撑：舞台后架、控台、追光台、看台、门头、大屏支撑都从这一跨往外接，上面也能挂灯光、线阵音响，不是只做 LED 屏背架。",
    specs:[["杆件模块","2.0 m / 根"],["钢管","Ø48 镀锌钢"],["节点","八孔圆盘 + 插销"],["圆盘间距","0.5 m"],["斜拉杆","Ø38"],["底座","可调丝杆底座"],["用途","通用框架支撑"]],
    note:"<b>搭建：</b>立杆插芯对接加高，横杆铸钢头卡进圆盘、敲紧插销即可，不用扣件扳手。地面不平靠底座丝杆调平。"};
}

/* 单独雷亚架常用规格（作者 2026-12-18 定：单独雷亚架也做几种规格）：
   宽×深×高，深度固定 2m 一跨，六档 2x2x2 / 2x2x4 / 4x2x2 /
   4x2x4 / 6x2x4 / 6x2x6（单跨单层到三跨三层），顶层铺钢脚手板。
   与背景架（进深 1m+后斜撑）分开：这是独立站立的框架本体。 */
function buildLayherStandalone(bays,levels){
  if(bays===1&&levels===1) return buildLayherSingle();
  var g=new THREE.Group();
  var W=bays*2,H=levels*2,X=[],Z=[-1,1];
  for(var i=0;i<=bays;i++) X.push(-W/2+i*2);
  X.forEach(function(x){ Z.forEach(function(z){ layherStandard(g,x,z,H); }); });
  for(var l=0;l<levels;l++){
    var y0=l*2+0.25,y1=l*2+1.75;
    [y0,y1].forEach(function(y){
      for(var b=0;b<bays;b++){
        layherLedger(g,V(X[b],y,1),V(X[b+1],y,1));
        layherLedger(g,V(X[b],y,-1),V(X[b+1],y,-1));
      }
      X.forEach(function(x){ layherLedger(g,V(x,y,-1),V(x,y,1)); });
    });
    for(var b2=0;b2<bays;b2++){
      if((b2+l)%2===0){
        layherDiagonal(g,V(X[b2],y0,1),V(X[b2+1],y1,1));
        layherDiagonal(g,V(X[b2+1],y0,-1),V(X[b2],y1,-1));
      }else{
        layherDiagonal(g,V(X[b2+1],y0,1),V(X[b2],y1,1));
        layherDiagonal(g,V(X[b2],y0,-1),V(X[b2+1],y1,-1));
      }
    }
    layherDiagonal(g,V(-W/2,y0,-1),V(-W/2,y1,1));
    layherDiagonal(g,V(W/2,y0,1),V(W/2,y1,-1));
  }
  /* 顶部钢脚手板：每跨两块 */
  for(var b3=0;b3<bays;b3++) [-0.51,0.51].forEach(function(z){
    var p=box(g,1.96,0.045,0.94,M.galvDark,X[b3]+1,H-0.20,z);
    p.material=new THREE.MeshStandardMaterial({color:0x9aa0a7,metalness:0.75,roughness:0.55});
    for(var i2=-4;i2<=4;i2++) box(g,0.05,0.012,0.86,M.steel,X[b3]+1+i2*0.21,H-0.172,z);
  });
  dim(g,V(-W/2,0.02,1.55),V(W/2,0.02,1.55),"宽 "+W.toFixed(1)+" m",0.17,V(0,0.14,0));
  dim(g,V(W/2+0.55,0.02,-1),V(W/2+0.55,0.02,1),"深 2.0 m",0.17,V(0,0.14,0));
  dim(g,V(-W/2-0.5,0,-1),V(-W/2-0.5,H,-1),"高 "+H.toFixed(1)+" m",0.17,V(0.14,0,0),V(-0.1,0,0));
  var kua=["","单跨","双跨","三跨"][bays]||(bays+"跨");
  var ceng=["","单层","两层","三层"][levels]||(levels+"层");
  return {group:g,target:V(0,H*0.47,0),dist:Math.max(W*1.35+3.4,H*2.2+2.6),
    name:"雷亚架 · 单独框架 "+W+"×2×"+H+"m", dims:"宽 "+W+" × 深 2 × 高 "+H+" m · "+kua+ceng,
    sub:"单独雷亚架 "+kua+ceng+"：2 米杆件一跨、深度 2 米、圆盘插销、四面斜拉、顶层铺钢脚手板。独立站立的通用框架，控台、追光台、看台、门头、灯光线阵吊挂都能用；做舞台背景架（进深 1 米加后斜撑）看「雷亚架背景架」五档。常用六档：2×2×2、2×2×4、4×2×2、4×2×4、6×2×4、6×2×6 米。",
    specs:[["规格（宽×深×高）",W+"×2×"+H+" m"],["跨数","2.0 m × "+bays+" 跨"],["层数","2.0 m × "+levels+" 层"],
      ["立杆",(bays+1)*2+" 根"],["钢管","Ø48 镀锌钢"],["节点","八孔圆盘 + 插销"],
      ["斜拉杆","Ø38"],["底座","可调丝杆底座"]],
    note:"<b>组件调用：</b>EB.leiYaJiaDanKua({size:\""+W+"x2x"+H+"\"})（宽x深x高）。高 4 米以上户外用加缆风绳或配重，地面不平靠底座丝杆调平。"};
}

function buildLayherLED(theme){
  theme=ledThemeKey(theme);
  var g=new THREE.Group();
  var X=[-3,-1,1,3], H=4, ZF=0, ZB=-1.0;
  X.forEach(function(x){ layherStandard(g,x,ZF,H); layherStandard(g,x,ZB,H); });
  var levels=[0.25,1.75,2.25,3.75];
  levels.forEach(function(y){
    for(var i=0;i<3;i++){
      layherLedger(g,V(X[i],y,ZF),V(X[i+1],y,ZF));
      layherLedger(g,V(X[i],y,ZB),V(X[i+1],y,ZB));
    }
    X.forEach(function(x){ layherLedger(g,V(x,y,ZB),V(x,y,ZF)); });
  });
  [1.25,3.25].forEach(function(y){       /* 屏体挂载横杆 */
    for(var i=0;i<3;i++) layherLedger(g,V(X[i],y,ZF),V(X[i+1],y,ZF));
  });
  for(var i=0;i<3;i++){                  /* 背面斜拉：两层交错 */
    if(i%2===0){ layherDiagonal(g,V(X[i],0.25,ZB),V(X[i+1],1.75,ZB)); layherDiagonal(g,V(X[i+1],2.25,ZB),V(X[i],3.75,ZB)); }
    else       { layherDiagonal(g,V(X[i+1],0.25,ZB),V(X[i],1.75,ZB)); layherDiagonal(g,V(X[i],2.25,ZB),V(X[i+1],3.75,ZB)); }
  }
  [-3,3].forEach(function(x){            /* 两端侧面斜拉 */
    layherDiagonal(g,V(x,0.25,ZB),V(x,1.75,ZF));
    layherDiagonal(g,V(x,2.25,ZF),V(x,3.75,ZB));
  });
  X.forEach(function(x,k){               /* 后斜撑落地 + 配重 */
    layherDiagonal(g,V(x,3.25,ZB),V(x,0.18,-3.1));
    tube(g,V(x,0.25,ZB),V(x,0.25,-3.1),0.024,M.galv,14);
    layherBase(g,x,-3.1);
    tube(g,V(x,0.1,-3.1),V(x,0.42,-3.1),0.024,M.galv,14);
    cyl(g,0.062,0.009,M.galvDark,x,0.25,-3.1,0,0,0,24);
    sandbag(g,x+0.05,0.10,-2.82,(k%2?0.12:-0.08));
    sandbag(g,x-0.04,0.24,-2.86,(k%2?-0.06:0.14));
  });
  /* LED 屏 6×3m，500×500 箱体 */
  var screen=new THREE.Group(); g.add(screen);
  box(screen,6.04,3.04,0.07,M.cabDark,0,2.1,0.20);
  var face=put(screen,new THREE.PlaneGeometry(6,3),
    new THREE.MeshBasicMaterial({map:ledThemeTex(6,3,theme),toneMapped:false}),0,2.1,0.242);
  face.castShadow=false;
  put(screen,new THREE.PlaneGeometry(6,3),
    new THREE.MeshStandardMaterial({map:ledBackTex,roughness:0.7,metalness:0.3}),
    0,2.1,0.162,0,Math.PI,0);
  X.forEach(function(x){                 /* 竖向挂屏方通 + 抱箍 */
    box(g,0.05,3.1,0.05,M.blackMetal,x,2.1,0.10);
    [0.75,1.75,2.75,3.5].forEach(function(y){
      box(g,0.09,0.07,0.16,M.steel,x,y,0.05);
    });
  });
  dim(g,V(-3,0.02,1.0),V(3,0.02,1.0),"屏宽 6.0 m",0.2,V(0,0.16,0));
  dim(g,V(-3.65,0,-1),V(-3.65,4,-1),"架高 4.0 m",0.2,V(0.16,0,0),V(-0.12,0,0));
  dim(g,V(3.65,0.02,0.24),V(3.65,0.02,-3.1),"进深 3.3 m",0.2,V(0,0.16,0));
  return {group:g,target:V(0,1.85,-0.7),dist:11.6,
    name:"雷亚架三跨框架 · 大屏示意", dims:"屏 6.0 × 3.0 m · 架高 4.0 m · "+ledThemeName(theme)+'背景',
    sub:"雷亚架通用框架的一种用法：三跨并排、两层高，前面挂 6×3 米 LED 大屏，后面每根立杆一根斜撑落地加配重。屏尺寸不大时一般不用雷亚架，配专用 LED 背架（见「LED背架」）。点「背面」看支撑结构。",
    specs:[["跨度","2.0 m × 3 跨"],["层高","2.0 m × 2 层"],["架体进深","1.0 m + 后斜撑"],["钢管","Ø48 镀锌钢"],["LED 箱体","500 × 500 mm"],["屏离地","0.6 m"],["屏面背景",ledThemeName(theme)+"（七套可换 · 无贴图默认红金）"]],
    note:"<b>搭建：</b>屏体用竖向方通抱在前排立杆上；架高超过 3 米必须加后斜撑和配重，户外再加缆风绳；小屏改用专用 LED 背架，更快更省料。"};
}

/* ================================================================
   素材 2/3 · 桁架
   标准截面只备一种：铁桁架 200×200（20 厘米），铝架 400×400（40 厘米）。
   铁桁架：方管焊接、深色烤漆、弦杆带螺栓孔（喷绘背景常用）
   铝  架：圆管弦杆、银色铝合金、端头法兰盘+螺栓（灯光/龙门）
   ================================================================ */
var IRON_SECTION=0.20, ALU_SECTION=0.40;
function trussSegment(len,section,type,light,showCore){
  /* light=组装用，省远看不见的孔；showCore 只给单段展示看内插芯。
     正面不露头（作者 2026-12-18 纠正）：桁架从正面看不露螺丝头——
     弦杆/法兰的孔一律与管面齐平的暗孔、不是凸起的钉头，内插连接芯
     组装时整根藏进接头里、不许在立柱顶和横梁端伸出来，螺栓只在背面。 */
  var g=new THREE.Group();
  var iron=type==="iron";
  var chordT = iron ? (section<=0.2?0.025:section<=0.3?0.03:0.04)
                    : (section<=0.2?0.038:section<=0.3?0.05:0.06);
  var braceT = iron ? 0.02 : 0.025;
  var a=section/2-chordT/2;
  var corners=[[a,a],[a,-a],[-a,-a],[-a,a]];   /* [y,z] */
  var chordMat=iron?M.iron:M.alu, braceMat=iron?M.ironEdge:M.aluBrace;
  function bar(p1,p2,t,mat){
    if(iron) squareBar(g,p1,p2,t,mat); else tube(g,p1,p2,t/2,mat,12);
  }
  corners.forEach(function(c){
    bar(V(-len/2,c[0],c[1]),V(len/2,c[0],c[1]),chordT,chordMat);
  });
  var bays=Math.max(1,Math.round(len/0.5));
  if(iron && len>0.5 && len<1) bays=2;   /* 70 厘米短段两节腹杆 */
  var xs=[]; for(var i=0;i<=bays;i++) xs.push(-len/2+len*i/bays);
  for(var f=0;f<4;f++){
    var A=corners[f], B=corners[(f+1)%4];
    xs.forEach(function(x,i){
      if(i===0||i===bays) return;
      bar(V(x,A[0],A[1]),V(x,B[0],B[1]),braceT,braceMat);
    });
    for(var i2=0;i2<bays;i2++){
      var flip=(i2+f)%2===0;
      var p1=flip?V(xs[i2],A[0],A[1]):V(xs[i2],B[0],B[1]);
      var p2=flip?V(xs[i2+1],B[0],B[1]):V(xs[i2+1],A[0],A[1]);
      bar(p1,p2,braceT,braceMat);
    }
  }
  [-len/2+0.015,len/2-0.015].forEach(function(x){   /* 端框 */
    for(var f=0;f<4;f++){
      var A=corners[f], B=corners[(f+1)%4];
      bar(V(x,A[0],A[1]),V(x,B[0],B[1]),braceT,braceMat);
    }
  });
  if(iron){
    /* 弦杆通长螺栓孔（实物特征）：暗孔与方管面齐平，正面/顶面都不
       凸钉头（多出的 0.6mm 只是防共面闪烁，肉眼是平的）。内插连接芯
       只有单段展示才伸出来看，组装调用一律不带、藏进相邻段里。 */
    corners.forEach(function(c){
      for(var x=-len/2+0.07;!light&&x<len/2-0.03;x+=0.16){
        cyl(g,0.0075,chordT+0.0012,M.hole,x,c[0],c[1],Math.PI/2,0,0,10);
        cyl(g,0.0075,chordT+0.0012,M.hole,x+0.08,c[0],c[1],0,0,0,10);
      }
      if(showCore)
        squareBar(g,V(len/2,c[0],c[1]),V(len/2+0.09,c[0],c[1]),chordT*0.72,M.steel);
    });
  }else{
    /* 法兰盘 + 4 个螺栓孔（孔与法兰面齐平，不凸螺丝头） */
    corners.forEach(function(c){
      [-1,1].forEach(function(s){
        var x=s*(len/2+0.006);
        cyl(g,section<=0.2?0.042:0.052,0.012,M.alu,x,c[0],c[1],0,0,Math.PI/2,24);
        for(var i=0;!light&&i<4;i++){
          var an=i*Math.PI/2+Math.PI/4, rr=section<=0.2?0.03:0.038;
          cyl(g,0.006,0.0132,M.hole,x,c[0]+Math.cos(an)*rr,c[1]+Math.sin(an)*rr,0,0,Math.PI/2,8);
        }
        cyl(g,chordT/2*0.8,0.03,M.aluBrace,s*(len/2-0.012),c[0],c[1],0,0,Math.PI/2,16);
      });
    });
  }
  return g;
}

function buildTrussDisplay(len,section,type){
  var g=new THREE.Group(), iron=type==="iron";
  var blockH=0.14, cy=blockH+section/2;
  var bx=Math.min(len*0.34,len/2-0.08);
  [-bx,bx].forEach(function(x){
    box(g,0.16,0.07,section+0.22,M.wood,x,0.035,0);
    box(g,0.16,0.07,section+0.22,M.wood,x,0.105,0,0,0.04,0);
  });
  var t=trussSegment(len,section,type,false,iron); t.position.y=cy; g.add(t);
  /* 单段展示才露右端内插芯看连接方式；场景组装调用不带芯、不露头 */
  var mm=Math.round(section*1000);
  var lh=len<=1?0.1:0.14;
  var lenText=iron&&len<1?Math.round(len*100)+" cm":len.toFixed(len%1?1:0)+" m";
  dim(g,V(-len/2,0.02,section/2+0.42),V(len/2,0.02,section/2+0.42),
      lenText,lh,V(0,0.1,0));
  dim(g,V(len/2+0.38,blockH,0),V(len/2+0.38,blockH+section,0),
      mm+" mm",lh,V(0.1,0,0),V(0.06,0,0));
  dim(g,V(-len/2-0.3,cy+section/2+0.16,-section/2),V(-len/2-0.3,cy+section/2+0.16,section/2),
      mm+"",lh*0.9,V(0,0.09,0));
  var dist=len<=0.5?1.9:len<1?2.25:len<=1?2.6:len<=1.5?3.4:len<=2?4.2:len<=3?5.6:7.0;
  if(iron) return {group:g,target:V(0,cy,0),dist:dist,
    name:"铁桁架 "+mm+"×"+mm+" · "+(len<1?Math.round(len*100)+" 厘米":len+" 米")+"段",
    dims:"截面 "+mm+" × "+mm+" mm · 长 "+len+" m",
    sub:"方管焊接、黑色烤漆，喷绘背景墙、签到墙最常用的架子。右端是内插连接芯，穿螺栓拼接。",
    specs:[["截面",mm+" × "+mm+" mm"],["单段长度",len<1?len+" m（"+Math.round(len*100)+" cm）":len+" m"],["弦杆","25×25 方管"],["腹杆","20×20 方管"],["连接","内插芯 + 螺栓"],["表面","黑色烤漆"]],
    note:"<b>用法：</b>背景墙四边框（4 米以内不加中立柱），喷绘布扎带在背面绑弦杆、正面干净；50 / 70 厘米短段用来凑尺寸收口，高度超 3 米加后斜支撑和配重。"};
  return {group:g,target:V(0,cy,0),dist:dist,
    name:"铝架 "+mm+"×"+mm+" · "+len+" 米段",
    dims:"截面 "+mm+" × "+mm+" mm · 长 "+len+" m",
    sub:"铝合金圆管弦杆、银色本色，端头法兰盘螺栓连接。挂灯、龙门架、吊屏用它，轻且承重好。",
    specs:[["截面",mm+" × "+mm+" mm"],["单段长度",len+" m"],["主管","Ø60 圆管"],["腹杆","Ø25 圆管"],["连接","法兰盘 + 螺栓"],["材质","6061-T6 铝合金"]],
    note:"<b>和铁桁架区别：</b>铝架是圆管银色带法兰，铁桁架是方管深色。400 截面属重型架，挂光束灯、龙门架和吊屏都够用。"};
}

/* 铁桁架方头：200×200×200 立方转角连接头，25 方管焊 12 条棱、
   六面斜腹杆，弦杆带连接孔，示意穿了几颗螺栓。 */
function ironCubeGroup(){   /* 方头本体，原点在立方中心 */
  var S=0.20, T=0.025, a=S/2-T/2;
  var c=new THREE.Group();
  [-a,a].forEach(function(u){ [-a,a].forEach(function(v){
    squareBar(c,V(-S/2,u,v),V(S/2,u,v),T,M.iron);
    squareBar(c,V(u,-S/2,v),V(u,S/2,v),T,M.iron);
    squareBar(c,V(u,v,-S/2),V(u,v,S/2),T,M.iron);
  });});
  [ [V(-a,-a,a),V(a,a,a)], [V(a,-a,-a),V(-a,a,-a)],     /* 前 / 后面斜腹杆 */
    [V(a,-a,a),V(a,a,-a)], [V(-a,-a,-a),V(-a,a,a)],     /* 右 / 左面 */
    [V(-a,a,a),V(a,a,-a)], [V(-a,-a,-a),V(a,-a,a)]      /* 顶 / 底面 */
  ].forEach(function(d){ squareBar(c,d[0],d[1],0.02,M.ironEdge); });
  [-a,a].forEach(function(u){ [-a,a].forEach(function(v){
    [-0.062,0.062].forEach(function(p){                 /* 弦杆连接孔，与管面齐平 */
      cyl(c,0.0075,T+0.0012,M.hole,p,u,v,Math.PI/2,0,0,10);
      cyl(c,0.0075,T+0.0012,M.hole,u,p,v,Math.PI/2,0,0,10);
      cyl(c,0.0075,T+0.0012,M.hole,u,v,p,0,0,Math.PI/2,10);
    });
  });});
  /* 螺栓只穿背面弦杆（作者 2026-12-18 纠正：正面不露头）：螺丝头在
     背面外侧、螺母在方头内侧，正面和侧面轮廓都平整，点背面才看得到。 */
  function boltBack(x,y){
    cyl(c,0.006,0.06,M.steel,x,y,-a,Math.PI/2,0,0,10);
    cyl(c,0.0115,0.009,M.steel,x,y,-a-0.032,Math.PI/2,0,0,6);
    cyl(c,0.011,0.008,M.galvDark,x,y,-a+0.03,Math.PI/2,0,0,6);
  }
  boltBack(-a,0.062); boltBack(a,-0.062); boltBack(a,0.062);
  return c;
}
function buildIronCube(){
  var g=new THREE.Group();
  var S=0.20, baseH=0.07, cy=baseH+S/2;
  [-0.07,0.07].forEach(function(x){ box(g,0.06,0.07,0.36,M.wood,x,0.035,0); });
  var c=ironCubeGroup(); c.position.y=cy; g.add(c);
  dim(g,V(-S/2,0.015,0.30),V(S/2,0.015,0.30),"方头 200×200×200",0.065,V(0,0.06,0));
  dim(g,V(0.27,baseH,-0.02),V(0.27,baseH+S,-0.02),"200",0.06,V(0.06,0,0),V(0.04,0,0));
  dim(g,V(-0.27,0.015,-S/2),V(-0.27,0.015,S/2),"200",0.06,V(0,0.06,0));
  return {group:g,target:V(0,0.16,0.03),dist:1.18,
    name:"铁桁架方头 · 20 厘米",
    dims:"方头 200 × 200 × 200 mm",
    sub:"200×200 铁桁架转角用的立方方头，方管焊接、六面斜腹杆，弦杆带连接孔，螺栓藏在背面、正面不露头，横竖桁架靠它接成直角。",
    specs:[["尺寸","200 × 200 × 200 mm"],["适用","200×200 铁桁架"],["方管","25×25 mm"],["腹杆","20×20 mm"],["连接","连接孔 + 螺栓"],["表面","黑色烤漆"]],
    note:"<b>用法：</b>背景墙、门头转角处用方头连接横竖桁架，算总尺寸时每个方头占 20 厘米，再用 50 / 70 厘米短段凑整。"};
}

/* ================================================================
   铝架常用配件（对照龙门架实物资料建）
   方套带滑轮沿立柱滑动、反头中间活页铰接、横担钢制挂葫芦、
   斜支撑=黑色铁横杆+铝斜杆、底座铁板带可调支腿。
   ================================================================ */
function partTag(parent,text,x,y,z,h){
  var sp=dimLabel(text,h||0.14); sp.userData.ebAnnotation=true; sp.position.set(x,y,z); parent.add(sp); return sp;
}
function aluSleeve(){          /* 方套 550×550×600，内 8 个 PVC 滑轮，+X 面接横梁 */
  var g=new THREE.Group(), a=0.24, H=0.60;
  [-a,a].forEach(function(x){ [-a,a].forEach(function(z){
    tube(g,V(x,0,z),V(x,H,z),0.025,M.alu,16);
  });});
  [0.025,H-0.025,0.30].forEach(function(y){
    tube(g,V(-a,y,a),V(a,y,a),0.019,M.aluBrace,12);
    tube(g,V(-a,y,-a),V(a,y,-a),0.019,M.aluBrace,12);
    tube(g,V(-a,y,-a),V(-a,y,a),0.019,M.aluBrace,12);
    tube(g,V(a,y,-a),V(a,y,a),0.019,M.aluBrace,12);
  });
  tube(g,V(-a,0.03,a),V(a,0.29,a),0.0125,M.aluBrace,10);
  tube(g,V(a,0.31,a),V(-a,0.57,a),0.0125,M.aluBrace,10);
  tube(g,V(a,0.03,-a),V(-a,0.29,-a),0.0125,M.aluBrace,10);
  tube(g,V(-a,0.31,-a),V(a,0.57,-a),0.0125,M.aluBrace,10);
  tube(g,V(-a,0.03,-a),V(-a,0.57,a),0.0125,M.aluBrace,10);
  [0.13,0.47].forEach(function(y){ [-0.17,0.17].forEach(function(x){
    [-0.205,0.205].forEach(function(z){          /* PVC 滑轮 Ø63 */
      cyl(g,0.0315,0.032,M.rubber,x,y,z,0,0,Math.PI/2,20);
      cyl(g,0.008,0.05,M.steel,x,y,z,0,0,Math.PI/2,10);
    });
  });});
  [-0.17,0.17].forEach(function(dy){ [-0.17,0.17].forEach(function(z){
    cyl(g,0.052,0.014,M.alu,0.282,0.30+dy,z,0,0,Math.PI/2,24);   /* 横梁法兰面 */
    tube(g,V(0.24,0.30+dy,z),V(0.282,0.30+dy,z),0.02,M.alu,12);
  });});
  return g;
}
function aluHinge(){           /* 反头：中间活页铰接的短桁架头，高约 840 */
  var g=new THREE.Group();
  var lo=trussSegment(0.32,ALU_SECTION,"alu"); lo.rotation.z=Math.PI/2; lo.position.y=0.16; g.add(lo);
  var up=trussSegment(0.42,ALU_SECTION,"alu"); up.rotation.z=Math.PI/2; up.position.y=0.63; g.add(up);
  [-0.23,0.23].forEach(function(z){
    box(g,0.11,0.24,0.016,M.steel,0,0.37,z);     /* 活页耳板 */
  });
  cyl(g,0.018,0.54,M.steel,0,0.37,0,Math.PI/2,0,0,14);
  [-0.29,0.29].forEach(function(z){ cyl(g,0.03,0.018,M.galvDark,0,0.37,z,Math.PI/2,0,0,6); });
  [-0.17,0.17].forEach(function(x){              /* 立直后锁紧螺栓 */
    cyl(g,0.008,0.09,M.steel,x,0.37,0.22,Math.PI/2,0,0,10);
    cyl(g,0.015,0.012,M.steel,x,0.37,0.27,Math.PI/2,0,0,6);
  });
  return g;
}
function aluBase(){            /* 底座铁板 800×800，可调支腿 + 四面横杆插口 */
  var g=new THREE.Group();
  box(g,0.80,0.03,0.80,M.blackMetal,0,0.095,0);
  box(g,0.52,0.018,0.52,M.ironEdge,0,0.118,0);
  [-0.34,0.34].forEach(function(x){ [-0.34,0.34].forEach(function(z){
    cyl(g,0.055,0.015,M.iron,x,0.008,z,0,0,0,20);
    cyl(g,0.012,0.11,M.steel,x,0.06,z,0,0,0,10);
    cyl(g,0.024,0.025,M.steel,x,0.085,z,0,0,0,6);
    tube(g,V(x-0.07,0.125,z),V(x+0.07,0.125,z),0.006,M.steel,8);
  });});
  [-0.17,0.17].forEach(function(x){ [-0.17,0.17].forEach(function(z){
    cyl(g,0.052,0.014,M.galvDark,x,0.132,z,0,0,0,24);
  });});
  box(g,0.20,0.07,0.07,M.iron,0.46,0.095,0); box(g,0.20,0.07,0.07,M.iron,-0.46,0.095,0);
  box(g,0.07,0.07,0.20,M.iron,0,0.095,0.46); box(g,0.07,0.07,0.20,M.iron,0,0.095,-0.46);
  return g;
}
function aluTopBar(){          /* 横担：钢制，拧在立柱顶端，伸出端挂葫芦 */
  var g=new THREE.Group();
  [-0.17,0.17].forEach(function(x){ [-0.17,0.17].forEach(function(z){
    cyl(g,0.052,0.014,M.galvDark,x,0.008,z,0,0,0,24);
    tube(g,V(x,0.01,z),V(x,0.09,z),0.018,M.blackMetal,12);
  });});
  box(g,0.46,0.035,0.46,M.blackMetal,0,0.105,0);
  box(g,0.07,0.12,0.07,M.blackMetal,-0.02,0.18,0);
  box(g,0.95,0.10,0.05,M.blackMetal,0.20,0.28,0);          /* 钢横梁 */
  box(g,0.95,0.018,0.09,M.ironEdge,0.20,0.335,0);
  tube(g,V(-0.19,0.12,0),V(0.52,0.25,0),0.016,M.blackMetal,12);  /* 斜拉 */
  box(g,0.035,0.17,0.014,M.steel,0.62,0.19,0);             /* 吊耳板 */
  cyl(g,0.018,0.03,M.hole,0.62,0.15,0,Math.PI/2,0,0,14);
  return g;
}
function chainHoist(loadLen){  /* 手拉葫芦：上钩、橙色机身、起重链+下钩、手拉链圈 */
  var g=new THREE.Group();
  put(g,new THREE.TorusGeometry(0.045,0.009,8,20,4.4),M.steel,0,-0.045,0,0,0,2.2);
  box(g,0.05,0.07,0.04,M.blackMetal,0,-0.11,0);
  cyl(g,0.115,0.09,M.orange,0,-0.24,0,Math.PI/2,0,0,32);
  cyl(g,0.096,0.025,M.blackMetal,0,-0.24,0.055,Math.PI/2,0,0,32);
  cyl(g,0.035,0.03,M.steel,0,-0.24,0.07,Math.PI/2,0,0,16);
  var y0=-0.34, y1=y0-loadLen;
  tube(g,V(-0.03,y0,0),V(-0.03,y1,0),0.006,M.steel,8);
  box(g,0.055,0.09,0.035,M.blackMetal,-0.03,y1-0.03,0);
  put(g,new THREE.TorusGeometry(0.042,0.009,8,20,4.4),M.steel,-0.03,y1-0.12,0,0,0,-0.6);
  var pts=[];
  for(var i=0;i<=24;i++){
    var t=i/24*Math.PI*2;
    pts.push(V(0.14+Math.cos(t)*0.055,-0.54+Math.sin(t)*0.30,0.06));
  }
  cable(g,pts,0.005,M.steel);
  return g;
}
function aluSupport(){         /* 斜支撑：黑色铁横杆 + 铝斜杆 + 扣环 */
  var g=new THREE.Group();
  box(g,1.30,0.06,0.06,M.iron,0,0.09,0);
  box(g,0.16,0.018,0.16,M.blackMetal,0.62,0.012,0);
  cyl(g,0.011,0.09,M.steel,0.62,0.055,0,0,0,0,10);
  tube(g,V(0.56,0.13,0),V(-0.38,1.12,0),0.024,M.alu,16);
  tube(g,V(0.20,0.50,0),V(0.08,0.63,0),0.032,M.galvDark,14);   /* 调节套 */
  put(g,new THREE.TorusGeometry(0.045,0.013,8,20),M.blackMetal,-0.42,1.16,0,0,Math.PI/2,0);
  box(g,0.07,0.09,0.05,M.steel,0.56,0.14,0);
  return g;
}
function aluCorner(){          /* 转角连接件：400 六面方头，圆管+法兰面 */
  var g=new THREE.Group(), a=0.17, S=0.40;
  var c=new THREE.Group(); c.position.y=S/2; g.add(c);
  [-a,a].forEach(function(u){ [-a,a].forEach(function(v){
    tube(c,V(-S/2,u,v),V(S/2,u,v),0.03,M.alu,16);
    tube(c,V(u,-S/2,v),V(u,S/2,v),0.03,M.alu,16);
    tube(c,V(u,v,-S/2),V(u,v,S/2),0.03,M.alu,16);
  });});
  [ [V(-a,-a,a),V(a,a,a)],[V(a,-a,-a),V(-a,a,-a)],[V(a,-a,a),V(a,a,-a)],
    [V(-a,-a,-a),V(-a,a,a)],[V(-a,a,a),V(a,a,-a)]
  ].forEach(function(d){ tube(c,d[0],d[1],0.0125,M.aluBrace,10); });
  [-a,a].forEach(function(u){ [-a,a].forEach(function(v){
    cyl(c,0.052,0.013,M.alu,u,v,0.207,Math.PI/2,0,0,24);
    cyl(c,0.052,0.013,M.alu,0.207,u,v,0,0,Math.PI/2,24);
    cyl(c,0.052,0.013,M.alu,u,0.207,v,0,0,0,24);
  });});
  return g;
}
function flangeSet(){          /* 法兰盘 Ø104 + 螺栓 */
  var g=new THREE.Group();
  box(g,0.58,0.04,0.34,M.wood,0,0.02,0);
  cyl(g,0.052,0.013,M.alu,-0.16,0.098,-0.04,Math.PI/2,0,0,28);
  for(var i=0;i<4;i++){
    var t=i*Math.PI/2+Math.PI/4;
    cyl(g,0.007,0.02,M.hole,-0.16+Math.cos(t)*0.038,0.098+Math.sin(t)*0.038,-0.04,Math.PI/2,0,0,10);
  }
  cyl(g,0.052,0.013,M.alu,-0.02,0.048,-0.06,0,0,0,28);
  cyl(g,0.052,0.013,M.alu,0.02,0.062,-0.02,0,0.5,0,28);
  [-0.02,0.05,0.12].forEach(function(z,i){
    var x=0.13+(i%2)*0.04;
    cyl(g,0.007,0.12,M.steel,x,0.052,z,0,0,Math.PI/2,10);
    cyl(g,0.014,0.011,M.steel,x-0.065,0.052,z,0,0,Math.PI/2,6);
    cyl(g,0.013,0.010,M.galvDark,x+0.04,0.052,z,0,0,Math.PI/2,6);
  });
  return g;
}
function lightHook(){          /* 灯钩：Ø60 半扣环抱主管，下带吊灯螺栓 */
  var g=new THREE.Group();
  [-0.17,0.17].forEach(function(x){ box(g,0.06,0.25,0.13,M.wood,x,0.125,0); });
  tube(g,V(-0.23,0.285,0),V(0.23,0.285,0),0.03,M.alu,18);
  put(g,new THREE.TorusGeometry(0.043,0.013,10,24),M.blackMetal,0,0.285,0,0,Math.PI/2,0);
  box(g,0.055,0.07,0.06,M.blackMetal,0,0.21,0);
  tube(g,V(0.03,0.23,0),V(0.13,0.23,0),0.008,M.steel,10);
  [-0.035,0.035].forEach(function(dy){
    put(g,new THREE.SphereGeometry(0.017,12,10),M.plastic,0.15,0.23+dy,0);
  });
  cyl(g,0.008,0.10,M.steel,0,0.13,0,0,0,0,10);
  put(g,new THREE.TorusGeometry(0.028,0.007,8,18),M.steel,0,0.055,0);
  return g;
}
function safetyRope(){         /* 保险绳：钢丝绳圈 + 两端登山扣 */
  var g=new THREE.Group(), pts=[];
  for(var i=0;i<=28;i++){
    var t=i/28*Math.PI*2;
    pts.push(V(Math.cos(t)*0.16,0.29+Math.sin(t)*0.24,Math.sin(t*2)*0.02));
  }
  cable(g,pts,0.006,M.steel);
  [0.55,0.05].forEach(function(y,i){
    var k=put(g,new THREE.TorusGeometry(0.032,0.0075,8,20),M.chrome,i?0.05:-0.04,y,0.02,0,0,i?0.5:-0.4);
    k.scale.y=1.55;
    cyl(g,0.011,0.045,M.galvDark,i?0.09:0.0,y+0.01,0.02,0,0,0.3,10);
  });
  return g;
}

function buildAluParts(which){
  var g=new THREE.Group();
  if(which===1){
    var s=aluSleeve(); s.position.x=-1.30; g.add(s);
    var h=aluHinge(); h.position.x=-0.20; g.add(h);
    var b=aluBase(); b.position.x=0.95; g.add(b);
    partTag(g,"方套 550×550×600",-1.30,0.16,0.74);
    partTag(g,"反头 高840",-0.20,0.16,0.74);
    partTag(g,"底座铁板 800×800",0.95,0.16,0.74);
    return {group:g,target:V(-0.15,0.42,0),dist:4.0,
      name:"铝架配件 · 方套 / 反头 / 底座", dims:"400×400 铝架配套",
      sub:"方套套在立柱上带滑轮上下滑动、侧面接横梁；反头中间有活页，立柱平躺接好再整体竖起；底座铁板带可调支腿和横杆插口。",
      specs:[["方套","550×550×600 mm · 8 滑轮"],["反头","高约 840 mm · 活页铰接"],["底座铁板","800×800 mm"],["支腿","4 只可调丝杆"],["材质","方套反头铝合金 · 底座钢"]],
      note:"<b>顺序：</b>底座调平 → 反头拧上底座 → 方套套在反头上 → 横梁接方套 → 立柱接反头竖起。"};
  }
  if(which===2){
    var stub=trussSegment(0.75,ALU_SECTION,"alu");
    stub.rotation.z=Math.PI/2; stub.position.set(-1.45,0.375,0); g.add(stub);
    var tb=aluTopBar(); tb.position.set(-1.45,0.75,0); g.add(tb);
    var ho=chainHoist(0.34); ho.position.set(-0.83,0.93,0); g.add(ho);
    var sup=aluSupport(); sup.position.x=0.75; g.add(sup);
    partTag(g,"横担 长950",-1.45,1.28,0.30);
    partTag(g,"手拉葫芦 2吨",-0.70,0.16,0.62);
    partTag(g,"斜支撑 横杆1.3m",0.80,0.16,0.62);
    return {group:g,target:V(-0.25,0.55,0),dist:4.2,
      name:"铝架配件 · 横担 / 葫芦 / 斜支撑", dims:"400×400 铝架配套",
      sub:"钢横担拧在立柱顶端，伸出端挂手拉葫芦吊横梁；斜支撑是黑色铁横杆加铝斜杆，横杆插底座、斜杆扣环抱立柱。",
      specs:[["横担","钢制 · 长约 950 mm"],["手拉葫芦","2 吨 · 带起重链和手拉链"],["斜支撑横杆","铁质 1.3 m"],["斜杆","铝合金 Ø48 带扣环"],["葫芦挂钩","上钩挂横担 · 下钩吊带"]],
      note:"<b>吊装：</b>葫芦下钩用吊带缠住横梁，两边同步手拉链把横梁升到预定高度，再锁紧方套和斜支撑。"};
  }
  var cn=aluCorner(); cn.position.x=-1.55; g.add(cn);
  var fl=flangeSet(); fl.position.set(-0.75,0,0.10); g.add(fl);
  var hk=lightHook(); hk.position.x=0.02; g.add(hk);
  var rp=safetyRope(); rp.position.x=0.72; g.add(rp);
  sandbag(g,1.48,0.085,0,0.08); sandbag(g,1.44,0.23,-0.03,-0.06);
  partTag(g,"转角 400×400×400",-1.55,0.15,0.66,0.13);
  partTag(g,"法兰盘 Ø104+螺栓",-0.75,0.15,0.66,0.13);
  partTag(g,"灯钩 Ø60扣环",0.02,0.15,0.66,0.13);
  partTag(g,"保险绳 800",0.72,0.15,0.66,0.13);
  partTag(g,"配重沙袋 560×270",1.48,0.15,0.66,0.13);
  return {group:g,target:V(-0.05,0.28,0),dist:4.4,
    name:"铝架配件 · 转角 / 法兰 / 灯钩等", dims:"400×400 铝架配套",
    sub:"六面转角方头接直角框架，法兰盘螺栓拼桁架段，灯钩扣环抱主管挂灯，保险绳二次保护，沙袋压底座配重。",
    specs:[["转角连接件","400×400×400 mm"],["法兰盘","Ø104 mm · 4 孔"],["灯钩","Ø60 半扣环（抱主管）"],["保险绳","钢丝绳约 800 mm 带登山扣"],["配重沙袋","560×270 mm"]],
    note:"<b>小件别省：</b>每台灯灯钩加保险绳，户外底座压沙袋再加缆风绳。"};
}

function buildGantry(){        /* 龙门架小组合：立柱+横梁+方套+横担葫芦+斜支撑+底座 */
  var g=new THREE.Group();
  var colTop=3.57, beamY=2.60;
  [-1,1].forEach(function(s){
    var x=s*2.0;
    var b=aluBase(); b.position.x=x; g.add(b);
    var h=aluHinge(); h.position.set(x,0.13,0); g.add(h);
    var col=trussSegment(2.60,ALU_SECTION,"alu");
    col.rotation.z=Math.PI/2; col.position.set(x,0.97+1.30,0); g.add(col);
    var sl=aluSleeve(); sl.position.set(x,beamY-0.30,0);
    if(s>0) sl.rotation.y=Math.PI;
    g.add(sl);
    var tb=aluTopBar(); tb.position.set(x,colTop,0);
    if(s>0) tb.rotation.y=Math.PI;
    g.add(tb);
    var hx=x-s*0.62;
    var ho=chainHoist(0.38); ho.position.set(hx,colTop+0.16,0); g.add(ho);
    /* 吊带缠横梁 */
    [-0.22,0.22].forEach(function(z){ box(g,0.055,0.48,0.014,M.orange,hx-0.03,beamY,z); });
    box(g,0.055,0.014,0.46,M.orange,hx-0.03,beamY+0.24,0);
    /* 斜支撑：前、后、外侧各一 */
    [-1,1].forEach(function(dz){
      box(g,0.06,0.06,1.10,M.iron,x,0.09,dz*0.88);
      tube(g,V(x,0.13,dz*1.34),V(x,1.68,dz*0.21),0.024,M.alu,14);
      box(g,0.16,0.018,0.16,M.blackMetal,x,0.012,dz*1.38);
    });
    box(g,1.0,0.06,0.06,M.iron,x+s*0.82,0.09,0);
    tube(g,V(x+s*1.24,0.13,0),V(x+s*0.21,1.68,0),0.024,M.alu,14);
    box(g,0.16,0.018,0.16,M.blackMetal,x+s*1.28,0.012,0);
    sandbag(g,x-s*0.18,0.20,0.30,s*0.1);
  });
  var beam=trussSegment(3.44,ALU_SECTION,"alu"); beam.position.y=beamY; g.add(beam);
  partTag(g,"横担",-2.0,4.12,0.25,0.17);
  partTag(g,"手拉葫芦",-1.30,3.55,0.42,0.17);
  partTag(g,"横梁 400",0,3.08,0.30,0.17);
  partTag(g,"方套",-2.55,2.60,0.42,0.17);
  partTag(g,"立柱 400",2.58,2.10,0.30,0.17);
  partTag(g,"斜支撑",-2.0,0.85,1.55,0.17);
  partTag(g,"反头",2.62,0.62,0.42,0.17);
  partTag(g,"底座铁板+沙袋",2.0,0.18,1.05,0.17);
  dim(g,V(-2.0,0.02,1.95),V(2.0,0.02,1.95),"立柱距 4.0 m",0.19,V(0,0.15,0));
  return {group:g,target:V(0,1.85,0),dist:9.2,
    name:"龙门架组装示意 · 400 铝架", dims:"立柱距 4.0 m · 高约 3.9 m",
    sub:"两根立柱加横梁：底座铁板压沙袋、反头竖立柱、方套抱立柱接横梁、顶上横担挂葫芦吊梁，前后外侧斜支撑加固。",
    specs:[["立柱 / 横梁","400×400 铝架"],["立柱距","4.0 m"],["横梁高","约 2.6 m（可升降）"],["配件","方套×2 横担×2 葫芦×2"],["支撑","反头 底座 斜支撑 沙袋"]],
    note:"<b>核对用法：</b>方套带着横梁沿立柱滑动，葫芦吊到高度后锁紧；实际跨度和高度按活动尺寸换桁架段数。"};
}

/* ================================================================
   素材 4 · 舞台（哑光纯色立方体，1×2m 台板拼装）
   本地规格：台高只有 40 / 70 厘米两种，哑光纯色不用地毯纹理，
   不做深色裙边，默认红色。
   斜坡和踏步不与舞台绑定，是独立件：舞台本体默认不带，
   可单独查看，也可选左侧/右侧/正面加到台上，高度颜色随舞台。
   斜坡斜面长 1 米、侧面宽 1 米；踏步宽 1 米。
   斜坡用途（定版）：一般是挡住舞台前沿、增加美观度，斜面
   上面可以放 PVC 字——放正面时沿舞台整宽，斜面预留空白字位。
   ================================================================ */
var STAGE_COLORS={
  red: ["红色",0x9e1620],
  grey:["灰色",0x5a5e64],
  blue:["蓝色",0x1d4e89]
};
function stageMat(colorKey){
  var col=STAGE_COLORS[colorKey]||STAGE_COLORS.red;
  return new THREE.MeshStandardMaterial({color:col[1],roughness:1,metalness:0});
}
/* 通体纯色立方体：所有面同一块哑光材质 */
function stageBox(parent,w,h,d,mat,x,y,z){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m);
  return m;
}
/* 舞台斜坡：楔形体，斜面长 slopeLen、宽 w，高端与台高 H 齐平，
   表面与舞台同一哑光纯色。局部坐标：高端在 z=0，坡脚朝 +Z。 */
function stageRamp(parent,w,H,slopeLen,mat,x,z){
  var run=Math.sqrt(Math.max(slopeLen*slopeLen-H*H,0.01));
  var a=w/2;
  var A=[-a,0,0], B=[a,0,0], C=[a,H,0], Dp=[-a,H,0], E=[-a,0,run], F=[a,0,run];
  var faces=[
    [[E,F,C,Dp],[[0,0],[w,0],[w,slopeLen],[0,slopeLen]]],   /* 斜面 */
    [[A,Dp,C,B],[[0,0],[0,H],[w,H],[w,0]]],                 /* 高端立面 */
    [[A,B,F,E],[[0,0],[w,0],[w,run],[0,run]]],              /* 底 */
    [[A,E,Dp],[[0,0],[run,0],[0,H]]],                       /* 左三角侧面 */
    [[B,C,F],[[0,0],[0,H],[run,0]]]                         /* 右三角侧面 */
  ];
  var pos=[],uv=[];
  faces.forEach(function(f){
    var idx=f[0].length===4?[0,1,2,0,2,3]:[0,1,2];
    idx.forEach(function(i){
      pos.push(f[0][i][0],f[0][i][1],f[0][i][2]);
      uv.push(f[1][i][0],f[1][i][1]);
    });
  });
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,mat);
  m.position.set(x,0,z); m.castShadow=true; m.receiveShadow=true; parent.add(m);
  return run;
}
/* 独立件 · 斜坡：斜面 1m，高端与台高齐平。侧面斜坡宽 1m；
   正面斜坡沿舞台整宽挡前沿（letterBand 时斜面留 PVC 字空白位）。
   局部坐标：高端在 z=0，坡脚朝 +Z。 */
var _pvcBandTex=null;
function pvcBandTex(){                 /* PVC 字位空白示意：虚线框，无具体文字 */
  if(_pvcBandTex) return _pvcBandTex;
  _pvcBandTex=makeTex(1024,160,function(c,w,h){
    c.clearRect(0,0,w,h);
    c.fillStyle="rgba(255,255,255,0.10)"; c.fillRect(6,6,w-12,h-12);
    c.strokeStyle="rgba(255,255,255,0.82)"; c.lineWidth=5;
    c.setLineDash([24,15]); c.strokeRect(8,8,w-16,h-16);
  });
  return _pvcBandTex;
}
function makeRamp(H,mat,width,letterBand){
  var g=new THREE.Group(), w=width||1.0;
  var run=stageRamp(g,w,H,1.0,mat,0,0);
  g.userData.depth=run; g.userData.width=w;
  if(letterBand){
    var t=0.52;                        /* 字位在斜面中段 */
    var band=new THREE.Mesh(new THREE.PlaneGeometry(w*0.66,0.52),
      new THREE.MeshBasicMaterial({map:pvcBandTex(),transparent:true,depthWrite:false}));
    band.position.set(0,H*(1-t)+run*0.008,run*t+H*0.008);
    band.rotation.x=-Math.atan2(run,H);
    band.renderOrder=6; band.userData.ebPvcBand=true; g.add(band);
  }
  return g;
}
/* 斜坡宽度（定版）：一般和舞台正面一样宽、整宽挡前沿；
   有时候两边要留踏步位置——frontSteps 时斜坡收窄居中，
   左右各留 1.15 米放一副 1 米宽踏步。踏步单独也放正面时
   斜坡让出右侧踏步口。 */
function rampForStage(W,H,mat,rampPos,stepsPos){
  if(rampPos==="frontSteps")
    return {part:makeRamp(H,mat,W-2.3,true),frontX:0};
  if(rampPos!=="front") return {part:makeRamp(H,mat),frontX:-W/2+0.85};
  if(stepsPos==="front"){
    var w=W-1.4;
    return {part:makeRamp(H,mat,w,true),frontX:-W/2+w/2};
  }
  return {part:makeRamp(H,mat,W,true),frontX:0};
}
/* 两边留踏步：正面左右各一副踏步，贴台边朝前 */
function frontSideSteps(g,W,D,H,mat){
  var last=null;
  [-1,1].forEach(function(sd){
    last=makeSteps(H,mat);
    last.position.set(sd*(W/2-0.575),0,D/2);
    g.add(last);
  });
  return last;
}
/* 独立件 · 踏步：宽 1m，级数随台高（40cm 一级、70cm 三级）。
   局部坐标：贴台边在 z=0，踏步朝 +Z 伸出。 */
function makeSteps(H,mat){
  var g=new THREE.Group();
  var n=Math.max(2,Math.round(H/0.2)), sh=H/n, tread=0.30;
  for(var j=1;j<n;j++){
    stageBox(g,1.0,j*sh,tread,mat,0,j*sh/2,(n-j-0.5)*tread);
  }
  g.userData.depth=(n-1)*tread;
  g.userData.count=n-1;
  return g;
}
var STAGE_POS_NAME={none:"未配置",left:"左侧",right:"右侧",front:"正面"};

function buildStage(W,D,H,colorKey,rampPos,stepsPos){
  rampPos=rampPos||"none"; stepsPos=stepsPos||"none";
  var g=new THREE.Group();
  var cm=Math.round(H*100);
  var col=STAGE_COLORS[colorKey]||STAGE_COLORS.red;
  var mat=stageMat(colorKey);
  /* 舞台本体：只做台体，哑光纯色立方体，默认不带斜坡不带踏步 */
  stageBox(g,W,H,D,mat,0,H/2,0);
  /* 独立件按需添加：左/右/正面，高度颜色随舞台 */
  var extra={front:0,left:0,right:0};
  function place(part,pos,frontX,sideZ){
    if(pos==="front"){ part.position.set(frontX,0,D/2); }
    else if(pos==="left"){ part.position.set(-W/2,0,sideZ); part.rotation.y=-Math.PI/2; }
    else { part.position.set(W/2,0,sideZ); part.rotation.y=Math.PI/2; }
    g.add(part);
    extra[pos]=Math.max(extra[pos],part.userData.depth);
  }
  var steps=null;
  if(rampPos!=="none"){
    /* 斜坡踏步同侧时斜坡让到后段，不打架 */
    var sameSide=(rampPos===stepsPos&&rampPos!=="front");
    var rr=rampForStage(W,H,mat,rampPos,stepsPos);
    place(rr.part,rampPos==="frontSteps"?"front":rampPos,rr.frontX,sameSide?-D/2+0.85:D/2-0.85);
    if(rampPos==="frontSteps") steps=frontSideSteps(g,W,D,H,mat);
  }
  if(stepsPos!=="none"&&rampPos!=="frontSteps"){
    steps=makeSteps(H,mat);
    place(steps,stepsPos,W/2-0.85,D/2-0.85);
  }
  dim(g,V(-W/2,0.02,D/2+extra.front+0.55),V(W/2,0.02,D/2+extra.front+0.55),"宽 "+W.toFixed(1)+" m",0.2,V(0,0.16,0));
  dim(g,V(-W/2-extra.left-0.6,0.02,-D/2),V(-W/2-extra.left-0.6,0.02,D/2),"深 "+D.toFixed(1)+" m",0.2,V(0,0.16,0));
  dim(g,V(W/2+0.55,0,-D/2),V(W/2+0.55,H,-D/2),"高 "+cm+" cm",0.2,V(0.16,0,0),V(0.1,0,0));
  return {group:g,target:V(0,H*0.45,0.3),
    dist:Math.max(W,D)*1.62+2.6+((rampPos!=="none"||stepsPos!=="none")?1.3:0),
    name:"舞台 "+W+"×"+D+" 米 · 高 "+cm+" 厘米",
    dims:"宽 "+W.toFixed(1)+" × 深 "+D.toFixed(1)+" × 高 "+H.toFixed(1)+" m",
    sub:"1×2 米台板拼装，哑光纯色通体包裹，舞台本体只做台体。斜坡和踏步是独立件、默认不带，位置可选：斜坡放正面时沿整宽挡住舞台前沿、增加美观度，斜面虚线框是预留的 PVC 字贴放位（先留空）；两边要上人就选「两边留踏步」，斜坡收窄居中、左右各一副踏步；也可放左侧、右侧或单独查看。",
    specs:[["台面尺寸",W+" × "+D+" m"],["台高",cm+" cm（40 / 70 两种）"],
           ["颜色",col[0]+((!colorKey||colorKey==="red")?"（默认）":"")],
           ["台板","1 × 2 m × "+(W*D/2)+" 块"],["材质","哑光纯色 · 通体同色"],
           ["斜坡（独立件）",rampPos==="none"?"未配置 · 按需添加"
             :rampPos==="front"?"正面整宽 "+W.toFixed(1)+" m · 挡前沿 · 留 PVC 字位"
             :rampPos==="frontSteps"?"正面居中 "+(W-2.3).toFixed(1)+" m · 两边留踏步 · 留 PVC 字位"
             :STAGE_POS_NAME[rampPos]+" · 斜面 1.0 m"],
           ["踏步（独立件）",rampPos==="frontSteps"?"正面左右各一副 · 宽 1.0 m · "+steps.userData.count+" 级"
             :stepsPos==="none"?"未配置 · 按需添加":STAGE_POS_NAME[stepsPos]+" · 宽 1.0 m · "+steps.userData.count+" 级"]],
    note:"<b>本地规格：</b>台高只有 40 厘米和 70 厘米两种，颜色默认红色，可切灰色、蓝色。斜坡宽度一般和舞台正面一样宽，挡前沿图美观、斜面上放 PVC 字，字位先留空、后期按活动字贴；两边留踏步时斜坡收窄居中；有些舞台没有斜坡，踏步常见放两侧边——都按需要单独配，高度颜色自动随舞台。"};
}

/* 斜坡单件查看 */
function buildRampAlone(H,colorKey){
  var g=new THREE.Group(), cm=Math.round(H*100);
  var col=STAGE_COLORS[colorKey]||STAGE_COLORS.red;
  var ramp=makeRamp(H,stageMat(colorKey)), run=ramp.userData.depth;
  ramp.position.z=-run/2; g.add(ramp);
  dim(g,V(0.66,H,-run/2),V(0.66,0.01,run/2),"斜面 1.0 m",0.13,V(0.1,0,0),V(0.1,0.1,0));
  dim(g,V(-0.5,0.02,run/2+0.35),V(0.5,0.02,run/2+0.35),"宽 1.0 m",0.13,V(0,0.1,0));
  dim(g,V(-0.72,0,-run/2),V(-0.72,H,-run/2),"高 "+cm+" cm",0.13,V(0.1,0,0),V(-0.06,0,0));
  return {group:g,target:V(0,H*0.42,0),dist:3.4,
    name:"斜坡 · 独立件", dims:"斜面 1.0 m · 宽 1.0 m · 配 "+cm+" 厘米台",
    sub:"和舞台分开的独立斜坡单件，斜面 1 米、宽 1 米，高端与台面齐平。斜坡一般是挡住舞台前沿、增加美观度，斜面上面可以放 PVC 字——放舞台正面时沿整宽拼、斜面留字位；侧面单件宽 1 米。有些舞台不配斜坡。",
    specs:[["斜面长","1.0 m"],["宽度","1.0 m"],["配台高",cm+" cm（40 / 70）"],["颜色",col[0]+" · 随舞台"],["配置","独立件 · 按需添加"]],
    note:"<b>摆法：</b>回「舞台」里选「斜坡·正面整宽」看挡前沿加 PVC 字位，也可放左侧、右侧，高度颜色自动随舞台。"};
}
/* 踏步单件查看 */
function buildStepsAlone(H,colorKey){
  var g=new THREE.Group(), cm=Math.round(H*100);
  var col=STAGE_COLORS[colorKey]||STAGE_COLORS.red;
  var steps=makeSteps(H,stageMat(colorKey)), sd=steps.userData.depth;
  steps.position.z=-sd/2; g.add(steps);
  dim(g,V(-0.5,0.02,sd/2+0.35),V(0.5,0.02,sd/2+0.35),"宽 1.0 m",0.13,V(0,0.1,0));
  dim(g,V(-0.72,0,-sd/2),V(-0.72,H,-sd/2),"配台高 "+cm+" cm",0.13,V(0.1,0,0),V(-0.06,0,0));
  return {group:g,target:V(0,H*0.42,0),dist:3.4,
    name:"踏步 · 独立件", dims:"宽 1.0 m · "+steps.userData.count+" 级 · 配 "+cm+" 厘米台",
    sub:"和舞台分开的独立踏步，宽 1 米，级数随台高。常见放舞台两侧边，也可以放正面。",
    specs:[["宽度","1.0 m"],["级数",steps.userData.count+" 级"],["配台高",cm+" cm（40 / 70）"],["颜色",col[0]+" · 随舞台"],["配置","独立件 · 按需添加"]],
    note:"<b>摆法：</b>回「舞台」里可选左侧、右侧或正面加上，高度颜色自动随舞台。"};
}

/* 合唱台阶：对照实物款建——三层台阶、毯面踏板带铝合金包边、
   正面挡板、银色方管支撑架（侧面和背面敞开能看清架子），
   按段拼长。每层高取 25cm（常见 20–30）、深 40cm，
   尺寸推算待确认。颜色红 / 灰，随舞台色。 */
function buildChoirSteps(L,colorKey){
  var g=new THREE.Group();
  var col=colorKey==="grey"?STAGE_COLORS.grey:STAGE_COLORS.red;
  var mat=stageMat(colorKey==="grey"?"grey":"red");
  var n=Math.max(1,Math.round(L/2.0)), seg=L/n;
  var tiers=[{top:0.25,front:0.60},{top:0.50,front:0.20},{top:0.75,front:-0.20}];
  /* 封缝做法（2026-12-18 修穿模/漏光）：旧版挡板下沿悬空 12mm、
     段间留 14mm 通缝、铝包边顶面与踏板共面闪烁。现在踏板整长
     一块实体盒体（六面封闭），下层踏板后沿多伸 25mm 埋进上层
     挡板背后；挡板上沿埋进本层踏板、下沿埋进下层踏板（首层落
     到地面以下 3mm），正面剖面全封闭不透光；段与段之间不留缝，
     接缝用铝压条盖住示意分段；包边比毯面高 3mm、前凸 4mm、两端
     各长 2mm，挡板两端各收 3mm——任何两块板都没有共面重叠。 */
  function slab(w,y0,y1,z0,z1,m,x){
    return box(g,w,y1-y0,z1-z0,m,x||0,(y0+y1)/2,(z0+z1)/2);
  }
  tiers.forEach(function(t,ti){
    var T=t.top, F=t.front, prev=T-0.25;
    slab(L,T-0.043,T-0.003,F-0.40-(ti<2?0.025:0),F,mat);                  /* 毯面踏板（实体封边） */
    slab(L-0.006,ti===0?-0.003:prev-0.035,T-0.010,F-0.028,F-0.004,mat);    /* 正面挡板（上下埋入） */
    slab(L+0.004,T-0.022,T,F-0.030,F+0.004,M.alu);                         /* 铝合金前包边（错开共面） */
    for(var i=1;i<n;i++){                                                  /* 段缝铝压条：盖缝不留通缝 */
      var sx=-L/2+seg*i;
      slab(0.008,T-0.005,T-0.001,ti<2?F-0.408:-0.580,F-0.026,M.galvDark,sx);
      slab(0.008,ti===0?-0.002:prev-0.012,T-0.018,F-0.007,F-0.0015,M.galvDark,sx);
    }
  });
  slab(L+0.004,0.728,0.750,-0.604,-0.576,M.alu);                           /* 顶层后包边（错开共面） */
  /* 支撑架：每段接缝一榀方管架，侧面带斜撑、脚垫。立腿顶埋进
     踏板底 15mm、板下横杆顶埋进 6mm，杆端与挡板至少留 12mm，
     斜撑上端收进横杆里——杆件要么埋入要么避开，不戳穿板面。 */
  var frameX=[];
  for(var j=0;j<=n;j++){
    var x=-L/2+j*seg;
    if(j===0) x+=0.045; if(j===n) x-=0.045;
    frameX.push(x);
    squareBar(g,V(x,0.028,0.56),V(x,0.028,-0.57),0.030,M.galv);            /* 地面纵杆 */
    [[0.52,0.222],[0.12,0.472],[-0.28,0.722],[-0.54,0.722]].forEach(function(q){
      squareBar(g,V(x,0.028,q[0]),V(x,q[1],q[0]),0.030,M.galv);            /* 立腿（顶埋入踏板） */
    });
    [[0.200,0.56,0.22],[0.450,0.16,-0.18],[0.700,-0.24,-0.57]].forEach(function(q){
      squareBar(g,V(x,q[0],q[1]),V(x,q[0],q[2]),0.026,M.galv);             /* 板下横杆（顶埋入踏板） */
    });
    squareBar(g,V(x,0.050,0.505),V(x,0.192,0.255),0.020,M.galvDark);       /* 侧面斜撑（上端收进横杆） */
    squareBar(g,V(x,0.050,0.10),V(x,0.442,-0.15),0.020,M.galvDark);
    squareBar(g,V(x,0.050,-0.525),V(x,0.692,-0.315),0.020,M.galvDark);
    [0.52,-0.54].forEach(function(z){
      box(g,0.075,0.020,0.095,M.rubber,x,0.008,z);                         /* 脚垫（底埋 2mm 不悬空） */
    });
  }
  /* 背面通长杆 + 段间斜拉 */
  [0.16,0.66].forEach(function(y){
    squareBar(g,V(-L/2+0.045,y,-0.54),V(L/2-0.045,y,-0.54),0.026,M.galv);
  });
  for(var k=0;k<n;k++){
    var x0=frameX[k], x1=frameX[k+1];
    if(k%2===0) squareBar(g,V(x0,0.09,-0.54),V(x1,0.63,-0.54),0.018,M.galvDark);
    else squareBar(g,V(x0,0.63,-0.54),V(x1,0.09,-0.54),0.018,M.galvDark);
  }
  var lh=L>=20?0.58:(L>=10?0.34:0.18);
  dim(g,V(-L/2,0.02,1.08),V(L/2,0.02,1.08),"长 "+L.toFixed(1)+" m",lh,V(0,lh*0.8,0));
  dim(g,V(L/2+0.55,0.02,-0.60),V(L/2+0.55,0.02,0.60),"总深 1.2 m",lh*0.82,V(0,lh*0.7,0));
  dim(g,V(L/2+0.55,0,-0.95),V(L/2+0.55,0.75,-0.95),"顶高 75 cm",lh*0.82,V(lh*0.7,0,0),V(lh*0.4,0,0));
  return {group:g,target:V(0,0.40,0),dist:L*1.05+3.4+Math.max(0,L-6)*0.38,
    name:"合唱台阶 · 三层 "+L+" 米", dims:"长 "+L.toFixed(1)+" m · 三层 · 每层深约 40 cm · 顶高约 75 cm",
    sub:"三层合唱台阶：毯面踏板带铝合金包边、正面挡板、银色方管支撑架带斜撑，按段拼长，6 / 10 / 20 米在下面切，颜色红灰随舞台。合唱、集体合影、颁奖站队摆舞台后排或地面都行。",
    specs:[["长度",L.toFixed(1)+" m（6 / 10 / 20 可切）"],["层数","三层"],
      ["每层高","约 25 cm（推算待确认）"],["每层深","约 40 cm（推算待确认）"],
      ["总深 / 顶高","约 1.2 m / 75 cm（推算待确认）"],
      ["拼装","约 2 m 一段 × "+n+" 段（推算待确认）"],
      ["颜色",col[0]+" · 红灰随舞台"],["结构","方管架 + 毯面踏板 + 正面挡板"]],
    note:"<b>待确认：</b>每层高深、单段长度是按常见合唱台推算的；你们本地是这种金属架加挡板的，还是舞台板拼的实心台阶？实际层高、层深、一段多长告诉我，我改成你们的规格。"};
}

/* ================================================================
   素材 5 · 灯光（摇头光束灯 / LED 帕灯，对照实物图建）
   ================================================================ */
function displayTex(main){
  return makeTex(256,160,function(g,w,h){
    g.fillStyle="#0a1626"; g.fillRect(0,0,w,h);
    g.strokeStyle="#1e3a5c"; g.lineWidth=4; g.strokeRect(4,4,w-8,h-8);
    g.fillStyle="#6fd0ff"; g.textAlign="center";
    g.font="700 58px Menlo,Consolas,monospace"; g.fillText(main,w/2,h*0.52);
    g.font="500 26px Menlo,Consolas,monospace"; g.fillStyle="#3d7fae";
    g.fillText("DMX 001",w/2,h*0.82);
  });
}
function glowSprite(color,size){
  var t=makeTex(128,128,function(g,w,h){
    var gr=g.createRadialGradient(64,64,2,64,64,64);
    gr.addColorStop(0,"rgba(255,255,255,1)");
    gr.addColorStop(0.35,"rgba(255,255,255,0.45)");
    gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr; g.fillRect(0,0,w,h);
  });
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,color:color,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false}));
  sp.scale.set(size,size,1); sp.renderOrder=15;
  return _ebMarkEffect(sp);
}
function lightCone(parent,z0,len,radius,color,op){
  /* 渐隐发射（定版）：顶点色近亮远淡，末端完全淡出、无硬边截断。
     叠加混合下黑色等于全透明。 */
  [[radius,op],[radius*0.55,op*1.5]].forEach(function(cfg){
    var geo=new THREE.ConeGeometry(cfg[0],len,32,16,true);
    var pos=geo.attributes.position, colors=new Float32Array(pos.count*3);
    for(var i=0;i<pos.count;i++){
      var t=(pos.getY(i)+len/2)/len;              /* 1=锥尖(灯头) 0=末端 */
      var k=Math.pow(Math.max(0,t),1.7);
      colors[i*3]=k; colors[i*3+1]=k; colors[i*3+2]=k;
    }
    geo.setAttribute("color",new THREE.BufferAttribute(colors,3));
    var m=new THREE.Mesh(geo,
      new THREE.MeshBasicMaterial({color:color,vertexColors:true,transparent:true,opacity:cfg[1],
        blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
    m.rotation.x=-Math.PI/2;            /* 锥尖朝灯头 */
    m.position.z=z0+len/2; m.renderOrder=12; _ebMarkEffect(m);
    parent.add(m);
  });
}
/* 光束方向（定版）：光束灯不是照明，是给观众看光柱渲染效果的，
   不全部平行朝一个方向。一排灯左右对称编排：一半冲天发散
   （中间陡、两边渐平并向外扇开），一半打向地面；灯头俯仰和
   支架水平转动都随光束方向。tilt 为灯头 rotation.x：负=抬头冲天，
   正=低头打地；yaw 为支架水平转角，右正左负向外发散。 */
function beamAim(i,count,sky){
  var c=(count-1)/2, u=count>1?(i-c)/c:0;
  var pair=Math.floor(Math.abs(i-c)+0.001);   /* 0=最中间一对 */
  if(sky===undefined) sky=pair%2===0;          /* 默认左右对称编排 */
  if(sky)                                      /* 冲天：中间约47°，越靠边越平、扇得越开 */
    return {sky:true, tilt:-(0.88-0.42*Math.abs(u)), yaw:u*0.62};
  return {sky:false, tilt:0.95-0.18*Math.abs(u), yaw:u*0.38};  /* 打地面：约44–52°陡下俯，不平射观众眼睛 */
}
function starKnob(parent,x,y,z,s){
  var g=new THREE.Group(); g.position.set(x,y,z); parent.add(g);
  cyl(g,0.02,0.03,M.plastic,0,0,0,0,0,Math.PI/2,14);
  for(var i=0;i<5;i++){
    var a=i*Math.PI*2/5;
    put(g,new THREE.SphereGeometry(0.014,10,8),M.plastic,s*0.012,Math.cos(a)*0.028,Math.sin(a)*0.028);
  }
  return g;
}
function ventSlots(parent,x,y,z,n,w,ry){
  for(var i=0;i<n;i++)
    box(parent,0.004,0.006,w,M.hole,x,y+i*0.013,z,0,ry||0,0);
}

/* 光束灯光色（定版版）：默认暖白（warmwhite 在组件库段补入），
   色板一键换色，光束锥体、镜头亮光同步变色。 */
var BEAM_COLORS={
  white: ["白色",0xe8f3ff],
  blue:  ["蓝色",0x2f7bff],
  purple:["紫色",0xa24dff],
  red:   ["红色",0xff2e22],
  green: ["绿色",0x20d95f],
  gold:  ["金黄",0xffb81f]
};
function groundSpot(parent,color,opacity){
  var t=makeTex(256,256,function(g,w,h){
    var gr=g.createRadialGradient(128,128,4,128,128,128);
    gr.addColorStop(0,"rgba(255,255,255,1)");
    gr.addColorStop(0.45,"rgba(255,255,255,0.42)");
    gr.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle=gr; g.fillRect(0,0,w,h);
  });
  var holder=new THREE.Group();
  holder.position.set(0.30,0.006,0.68); holder.rotation.y=0.42; /* 沿光束朝向，随加长落远 */
  parent.add(holder);
  var m=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.85),
    new THREE.MeshBasicMaterial({map:t,color:color,transparent:true,opacity:opacity,
      blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  m.rotation.x=-Math.PI/2; m.renderOrder=8; _ebMarkEffect(m);
  holder.add(m);
  return m;
}

function buildBeamLight(on,colorKey){
  var g=new THREE.Group();
  var col=BEAM_COLORS[colorKey]||BEAM_COLORS.white;
  /* 底座 */
  [[-0.15,-0.11],[0.15,-0.11],[-0.15,0.11],[0.15,0.11]].forEach(function(p){
    cyl(g,0.022,0.025,M.rubber,p[0],0.013,p[1]);
  });
  rbox(g,0.38,0.125,0.28,0.02,M.plastic,0,0.088,0);
  rbox(g,0.34,0.03,0.24,0.012,M.plastic2,0,0.16,0);
  [-1,1].forEach(function(s){            /* 两侧提手 */
    tube(g,V(s*0.19,0.10,-0.085),V(s*0.235,0.10,-0.07),0.011,M.steel,10);
    tube(g,V(s*0.19,0.10,0.085),V(s*0.235,0.10,0.07),0.011,M.steel,10);
    tube(g,V(s*0.235,0.10,-0.07),V(s*0.235,0.10,0.07),0.013,M.plastic2,10);
    ventSlots(g,s*0.191,0.055,-0.02,4,0.07);
  });
  var scr=put(g,new THREE.PlaneGeometry(0.095,0.06),
    new THREE.MeshBasicMaterial({map:displayTex("380")}),-0.045,0.09,0.142);
  scr.castShadow=false;
  box(g,0.115,0.078,0.006,M.cabDark,-0.045,0.09,0.139);
  for(var i=0;i<4;i++)
    cyl(g,0.008,0.008,M.plastic2,0.045+(i%2)*0.035,0.108-((i/2)|0)*0.036,0.142,Math.PI/2,0,0,12);
  cyl(g,0.005,0.008,new THREE.MeshBasicMaterial({color:on?0x39d97e:0x223328}),0.13,0.12,0.142,Math.PI/2,0,0,8);
  cable(g,[V(0.1,0.08,-0.14),V(0.22,0.05,-0.3),V(0.42,0.012,-0.34),V(0.62,0.012,-0.18),V(0.72,0.012,-0.34)],0.0075);
  /* U 型支架 */
  var yoke=new THREE.Group(); yoke.position.y=0.175; yoke.rotation.y=0.42; g.add(yoke);
  cyl(yoke,0.115,0.035,M.plastic2,0,0.005,0,0,0,0,28);
  rbox(yoke,0.36,0.055,0.13,0.02,M.plastic,0,0.045,0);
  [-1,1].forEach(function(s){
    var arm=rbox(yoke,0.058,0.32,0.115,0.02,M.plastic,s*0.163,0.20,0);
    arm.rotation.z=-s*0.05;
    cyl(yoke,0.058,0.062,M.plastic2,s*0.163,0.335,0,0,0,Math.PI/2,24);
    cyl(yoke,0.026,0.068,M.blackMetal,s*0.163,0.335,0,0,0,Math.PI/2,18);
    ventSlots(yoke,s*0.194,0.10,0,5,0.06);
  });
  /* 灯头：大圆筒 + 大镜头（实物 170mm 镜片） */
  var head=new THREE.Group(); head.position.y=0.335; head.rotation.x=-0.60; yoke.add(head);
  var body=put(head,new THREE.CylinderGeometry(0.128,0.112,0.34,36),M.plastic,0,0,-0.01,Math.PI/2,0,0);
  body.scale.x=0.96;
  put(head,new THREE.CylinderGeometry(0.112,0.088,0.07,36),M.plastic2,0,0,-0.205,Math.PI/2,0,0);
  cyl(head,0.07,0.02,M.cabDark,0,0,-0.245,Math.PI/2,0,0,24);
  for(var r=0;r<6;r++)                   /* 后部散热环 */
    put(head,new THREE.TorusGeometry(0.114-r*0.002,0.004,8,36),M.cabDark,0,0,-0.13-r*0.016);
  [-1,1].forEach(function(s){            /* 侧面散热格栅 */
    for(var k=0;k<6;k++) box(head,0.005,0.07,0.007,M.hole,s*0.118,0.01,-0.06+k*0.018);
    box(head,0.006,0.028,0.15,M.plastic2,s*0.121,-0.055,0.0);
  });
  cyl(head,0.132,0.035,M.blackMetal,0,0,0.165,Math.PI/2,0,0,36);
  put(head,new THREE.TorusGeometry(0.112,0.011,10,40),M.plastic2,0,0,0.185);
  var lensMat=new THREE.MeshPhysicalMaterial({
    color:on?new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.35):0x2c4a63,
    metalness:0.1,roughness:0.08,
    emissive:on?col[1]:0x0a1a28,emissiveIntensity:on?1.8:0.4,clearcoat:1});
  var lens=put(head,new THREE.SphereGeometry(0.104,36,20),lensMat,0,0,0.145);
  lens.scale.z=0.42;
  var inner=put(head,new THREE.SphereGeometry(0.058,28,16),
    new THREE.MeshBasicMaterial({toneMapped:false,
      color:on?new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.6):0x39566e}),0,0,0.172);
  inner.scale.z=0.35;
  if(on){
    _ebEffectMaterial(lens,new THREE.MeshPhysicalMaterial({color:0x2c4a63,
      metalness:0.1,roughness:0.08,emissive:0x0a1a28,emissiveIntensity:0.4,clearcoat:1}));
    _ebEffectMaterial(inner,new THREE.MeshStandardMaterial({color:0x39566e,
      metalness:0.1,roughness:0.18}));
    var isWhite=!colorKey||colorKey==="white"||colorKey==="warmwhite";
    /* 光束加长一倍（2.85 → 5.7 m），渐隐发射，末端完全淡出 */
    lightCone(head,0.19,5.7,0.34,col[1],isWhite?0.14:0.20);
    var gl=glowSprite(col[1],0.38);
    gl.material.toneMapped=false; gl.position.z=0.22; head.add(gl);
    var pt=new THREE.PointLight(col[1],2.2,5,1.6); pt.position.z=0.4; _ebMarkEffect(pt); head.add(pt);
  }
  dim(g,V(-0.24,0.01,0.34),V(0.24,0.01,0.34),"宽 480",0.075,V(0,0.06,0));
  dim(g,V(-0.42,0,-0.1),V(-0.42,0.62,-0.1),"高 620",0.075,V(0.06,0,0),V(-0.04,0,0));
  return {group:g,target:on?V(0.75,1.75,1.5):V(0,0.31,0),dist:on?8.2:1.85,
    name:"射灯 · 摇头光束灯 380", dims:"480 × 340 × 620 mm",
    sub:"380 级摇头光束灯：方底座带显示屏和提手、U 型支架、大圆筒灯头。光束不是照明，是给观众看光柱效果的：默认暖白、长约 5.7 米渐隐淡出、斜冲上天，色板可一键换色。一排灯怎么发散，切上面的「一排发散效果」看。",
    specs:[["整机","480×340×620 mm"],["光源","380W 灯泡"],["镜头","Ø170 mm"],
           ["光束颜色",on?col[0]+((!colorKey||colorKey==="warmwhite")?"（默认）":""):"关灯"],
           ["光束角","约 2.5°"],["控制","DMX512"],["重量","约 17 kg"]],
    note:"<b>摆法：</b>落地排在屏前或放龙门架横梁上，间距 0.8–1.2 米一台。一排灯不平行打一个方向：一半冲天发散、一半打地面，靠光柱变化渲染气氛；关掉光束可看清灯体细节。"};
}

/* 一排光束灯发散演示：8 台落地一排，一半冲天发散、一半低扫地面，
   灯头和支架朝向随光束。落地灯打地面的那几台下俯放浅，光柱贴地扫出。 */
function buildBeamFan(colorKey){
  var g=new THREE.Group(), count=8;
  var col=BEAM_COLORS[colorKey]||BEAM_COLORS.warmwhite;
  for(var i=0;i<count;i++){
    var aim=beamAim(i,count);
    var tilt=aim.sky?aim.tilt:0.13;             /* 落地打地面：浅下俯贴地扫 */
    var f=compBeamFixture(colorKey,5.7,tilt,aim.yaw);
    f.position.set(-3.5+i*1.0,0,-1.2);
    g.add(f);
  }
  dim(g,V(-3.5,0.02,-2.15),V(3.5,0.02,-2.15),"8 台 · 间距 1 m",0.17,V(0,0.13,0));
  return {group:g,target:V(0,1.85,0.4),dist:13.5,
    name:"光束灯 · 一排发散效果", dims:"8 台一排 · 间距 1 m · 光束 5.7 m 渐隐",
    sub:"光束灯不一定都朝着舞台打，光束不是照明，主要是给观众方向观看、用光柱变化渲染效果：8 台一排左右对称，一半冲天发散（中间陡、两边扇开），一半低扫地面，灯头朝向都跟着光束走。默认暖白，颜色在下面换。",
    specs:[["数量","8 台 · 间距 1 m"],["光束方向","一半冲天发散 · 一半打地面"],
           ["光束长","5.7 m · 越远越淡渐隐"],
           ["光束颜色",col[0]+((!colorKey||colorKey==="warmwhite")?"（默认）":"")],
           ["灯头","俯仰 + 支架转动随光束"],["光源","380W 灯泡"]],
    note:"<b>编排规则：</b>不全部平行朝舞台或观众一个方向。龙门架横梁上同一套编排：冲天的扇开、打地面的下俯到台前地面；配烟雾机光路才明显。看单台细节切「单台」。"}; 
}

/* 帕灯摆法（真实摆法，作者确认）：灯钩挂铝架横梁、灯头朝舞台
   下俯打面光；没有光束打出来，只亮灯珠且要够亮；默认暖白，
   颜色可调。光束只给摇头光束灯。单台细节版把灯面转给镜头，
   只是方便看灯珠结构；上龙门架时组件已把灯头转朝舞台。 */
var PAR_COLORS={
  white: ["白色",0xffffff],
  warm:  ["暖黄",0xffc46b],
  red:   ["红色",0xff2a1e],
  blue:  ["蓝色",0x2b6bff],
  purple:["紫色",0x9a4dff],
  green: ["绿色",0x20d95f]
};
function buildParLight(on,colorKey){
  var g=new THREE.Group();
  var col=PAR_COLORS[colorKey]||PAR_COLORS.white;
  var trussY=1.04, chordY=trussY-0.17, chordZ=0.17;  /* 400 铝架前下弦杆 */
  var canY=0.50, canZ=chordZ;

  /* 400 铝架横梁（1 米段节选） */
  var beam=trussSegment(1.0,ALU_SECTION,"alu"); beam.position.y=trussY; g.add(beam);

  /* 灯钩：扣环抱前下弦杆，下带吊灯螺栓 */
  put(g,new THREE.TorusGeometry(0.043,0.013,10,24),M.blackMetal,0,chordY,chordZ,0,Math.PI/2,0);
  box(g,0.06,0.055,0.06,M.blackMetal,0,chordY-0.055,chordZ);
  tube(g,V(0.03,chordY-0.045,chordZ),V(0.12,chordY-0.045,chordZ),0.008,M.steel,10);
  [-0.035,0.035].forEach(function(dy){
    put(g,new THREE.SphereGeometry(0.017,12,10),M.plastic,0.14,chordY-0.045+dy,chordZ);
  });
  cyl(g,0.008,0.05,M.steel,0,0.795,chordZ,0,0,0,10);

  /* 双耳支架朝上吊挂：两臂 + 顶横担片，中心孔穿灯钩螺栓 */
  [-1,1].forEach(function(s){
    box(g,0.008,0.30,0.045,M.blackMetal,s*0.168,0.64,canZ);
  });
  box(g,0.345,0.012,0.05,M.blackMetal,0,0.785,canZ);
  cyl(g,0.014,0.012,M.steel,0,0.772,canZ,0,0,0,6);

  /* 保险绳：弦杆到支架臂，二次保护 */
  cable(g,[V(-0.09,chordY+0.02,chordZ),V(-0.22,0.80,chordZ+0.02),
           V(-0.24,0.66,chordZ+0.02),V(-0.172,0.60,canZ)],0.004,M.steel);

  /* 灯体：压铸铝散热鳍片圆筒；细节版灯面朝镜头（+Z）看灯珠，微微下俯 */
  var can=new THREE.Group(); can.position.set(0,canY,canZ); can.rotation.x=0.12; g.add(can);
  cyl(can,0.135,0.20,M.plastic,0,0,-0.01,Math.PI/2,0,0,40);
  for(var i=0;i<56;i++){                 /* 通长散热鳍片 */
    var a=i*Math.PI*2/56;
    var fin=box(can,0.004,0.018,0.185,M.plastic2,Math.cos(a)*0.14,Math.sin(a)*0.14,-0.01);
    fin.rotation.z=a+Math.PI/2;
  }
  cyl(can,0.125,0.025,M.plastic2,0,0,-0.12,Math.PI/2,0,0,36);
  var scr=put(can,new THREE.PlaneGeometry(0.07,0.045),
    new THREE.MeshBasicMaterial({map:displayTex("A001")}),0,0.02,-0.134,0,Math.PI,0);
  scr.castShadow=false;
  for(var k=0;k<4;k++) cyl(can,0.006,0.008,M.plastic2,-0.045+k*0.03,-0.035,-0.134,Math.PI/2,0,0,10);
  cyl(can,0.142,0.018,M.blackMetal,0,0,0.095,Math.PI/2,0,0,40);
  cyl(can,0.132,0.008,M.cabDark,0,0,0.104,Math.PI/2,0,0,40);
  /* 18 颗灯珠：6 + 12 两圈，银色反光杯。开灯只亮灯珠，不打光束 */
  var ledOffMat=new THREE.MeshStandardMaterial({color:0xb9c2cc,metalness:0.3,
    roughness:0.15,emissive:0x11141a,emissiveIntensity:0.3});
  var ledMat=on
    ? new THREE.MeshBasicMaterial({toneMapped:false,
        color:new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.15)})
    : ledOffMat;
  function led(x,y){
    cyl(can,0.021,0.010,M.chrome,x,y,0.108,Math.PI/2,0,0,18);
    var d=put(can,new THREE.SphereGeometry(0.0165,16,10),ledMat,x,y,0.112);
    d.scale.z=0.55; d.castShadow=false;
    if(on) _ebEffectMaterial(d,ledOffMat);
  }
  for(var i2=0;i2<6;i2++){ var a2=i2*Math.PI/3+0.26; led(Math.cos(a2)*0.048,Math.sin(a2)*0.048); }
  for(var i3=0;i3<12;i3++){ var a3=i3*Math.PI/6; led(Math.cos(a3)*0.098,Math.sin(a3)*0.098); }
  for(var s2=0;s2<6;s2++){ var a4=s2*Math.PI/3+0.5;
    cyl(can,0.004,0.008,M.steel,Math.cos(a4)*0.126,Math.sin(a4)*0.126,0.106,Math.PI/2,0,0,8); }
  if(on){                                /* 灯面亮光（贴灯头，无光锥） */
    var gl=glowSprite(col[1],0.50);
    gl.material.opacity=0.72; gl.material.toneMapped=false;
    gl.position.z=0.15; can.add(gl);
    var core=glowSprite(col[1],0.30);
    core.material.opacity=0.62; core.material.toneMapped=false;
    core.position.z=0.14; can.add(core);
  }
  [-1,1].forEach(function(s){ starKnob(g,s*0.188,canY,canZ,s); });
  /* 电源线：灯尾上引，沿横梁走 */
  cable(g,[V(0.06,canY+0.04,0.02),V(0.19,0.68,-0.04),V(0.32,0.88,0.04),
           V(0.44,chordY+0.02,chordZ-0.02),V(0.53,chordY-0.02,chordZ+0.02)],0.0065);
  dim(g,V(-0.19,0.01,0.62),V(0.19,0.01,0.62),"灯宽 380",0.075,V(0,0.06,0));
  return {group:g,target:V(0,0.68,0.05),dist:2.10,
    name:"帕灯 · LED 18×10W", dims:"Ø290 灯体 · 挂 400 铝架横梁",
    sub:"压铸铝散热鳍片灯体、18 颗灯珠，灯钩挂在铝架横梁下。单台细节版把灯面转给镜头方便看灯珠；上龙门架时灯头朝舞台下俯打面光。开灯只见灯珠发亮、没有光束，默认暖白，颜色可调。",
    specs:[["灯体","Ø290 × 220 mm"],["灯珠","18 × 10W RGBW"],
           ["灯珠颜色",on?col[0]+((!colorKey||colorKey==="warmwhite")?"（默认）":""):"关灯"],
           ["出光角","约 40°"],["吊挂","双耳支架 + 灯钩 + 保险绳"],
           ["控制","DMX512"],["重量","约 4.5 kg"]],
    note:"<b>摆法：</b>挂铝架横梁、灯头朝舞台打面光，每台加保险绳；这页单台细节版灯面朝镜头只为看清灯珠。模型里只亮灯珠、不打光束，默认暖白可一键换色；光束只给摇头光束灯。"};
}

/* ================================================================
   素材 6 · 音响（线阵 / 全频 / 返听，对照实物图建）
   ================================================================ */
function trapCabinet(w,h,d,backScale){
  var f=w/2, b=w*backScale/2, y=h/2, zf=d/2, zb=-d/2;
  var F=[[-f,-y,zf],[f,-y,zf],[f,y,zf],[-f,y,zf]];
  var B=[[-b,-y,zb],[b,-y,zb],[b,y,zb],[-b,y,zb]];
  var quads=[[F[0],F[1],F[2],F[3]],[B[1],B[0],B[3],B[2]],
             [F[1],B[1],B[2],F[2]],[B[0],F[0],F[3],B[3]],
             [F[3],F[2],B[2],B[3]],[B[0],B[1],F[1],F[0]]];
  var pos=[],uv=[];
  quads.forEach(function(q){
    [0,1,2,0,2,3].forEach(function(i){ pos.push(q[i][0],q[i][1],q[i][2]); uv.push(0,0); });
  });
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  return geo;
}
function speakerCabinet(w,h,d,kind,opts){
  opts=opts||{};
  var g=new THREE.Group();
  put(g,trapCabinet(w,h,d,opts.back||0.84),M.cab,0,0,0);
  box(g,w-0.015,h-0.015,0.012,M.cabDark,0,0,d/2+0.002);
  var gr=put(g,new THREE.PlaneGeometry(w-0.035,h-0.035),
    new THREE.MeshStandardMaterial({map:grilleTexture(kind),roughness:0.62,metalness:0.45}),
    0,0,d/2+0.010);
  gr.castShadow=false;
  box(g,0.055,0.028,0.006,M.chrome,0,-h/2+0.045,d/2+0.013);   /* 铭牌 */
  [-1,1].forEach(function(s){
    var sx=s*(w/2-0.035);
    rbox(g,0.02,0.075,0.19,0.008,M.cabDark,sx,opts.handleY||0,0.01);      /* 侧把手凹槽 */
    tube(g,V(sx,(opts.handleY||0)+0.005,-0.055),V(sx,(opts.handleY||0)+0.005,0.075),0.011,M.blackMetal,10);
    if(opts.rigging){
      /* 线阵侧面吊挂弧板 + 插销（实物银色弧形件） */
      var plate=box(g,0.008,0.20,0.045,M.steel,s*(w/2-0.012),0,-d/2+0.10);
      plate.rotation.x=0.35;
      [-0.07,0,0.07].forEach(function(dy){
        cyl(g,0.009,0.02,M.hole,s*(w/2-0.008),dy,-d/2+0.10-dy*0.35,0,0,Math.PI/2,10);
      });
      cyl(g,0.011,0.035,M.chrome,s*(w/2-0.006),h/2-0.035,d/2-0.03,0,0,Math.PI/2,12);
      cyl(g,0.011,0.035,M.chrome,s*(w/2-0.006),-h/2+0.035,d/2-0.03,0,0,Math.PI/2,12);
      box(g,0.008,0.09,0.05,M.steel,s*(w/2-0.012),h/2-0.05,d/2-0.035);
    }
  });
  /* 背板接口 */
  box(g,0.13,0.10,0.01,M.cabDark,0,-h*0.18,-d/2-0.003);
  [-0.032,0.032].forEach(function(x){
    cyl(g,0.016,0.016,M.plastic2,x,-h*0.18,-d/2-0.008,Math.PI/2,0,0,14);
    cyl(g,0.007,0.02,new THREE.MeshStandardMaterial({color:0x2456a8,roughness:0.5}),x,-h*0.18,-d/2-0.01,Math.PI/2,0,0,10);
  });
  return g;
}

function buildLineArray(){
  var g=new THREE.Group();
  /* 头顶铝架横梁（直接调用素材 3） */
  var truss=trussSegment(1.7,ALU_SECTION,"alu"); truss.position.set(0,3.08,-0.05); g.add(truss);
  /* 电动葫芦 */
  rbox(g,0.20,0.30,0.17,0.03,M.plastic,0,2.72,-0.05);
  cyl(g,0.075,0.19,M.plastic2,0,2.76,-0.05,0,0,Math.PI/2,20);
  box(g,0.205,0.05,0.175,M.orange,0,2.63,-0.05);
  tube(g,V(0,2.88,-0.05),V(0,3.04,-0.05),0.008,M.steel,8);
  tube(g,V(0,2.58,-0.05),V(0,2.44,-0.05),0.006,M.steel,8);
  cable(g,[V(0.09,2.62,-0.05),V(0.2,2.3,-0.12),V(0.16,1.9,-0.2)],0.006);
  /* 吊挂架 */
  var frame=new THREE.Group(); frame.position.set(0,2.36,0.02); g.add(frame);
  [-1,1].forEach(function(s){
    box(frame,0.012,0.09,0.62,M.blackMetal,s*0.36,0,0);
    for(var i=0;i<7;i++) cyl(frame,0.008,0.016,M.hole,s*0.36,0.02,-0.24+i*0.08,0,0,Math.PI/2,8);
  });
  [-0.26,0,0.26].forEach(function(z){ box(frame,0.72,0.03,0.05,M.blackMetal,0,0.03,z); });
  box(frame,0.05,0.10,0.012,M.steel,0,0.09,-0.05);
  tube(g,V(0,2.44,-0.05),V(0,2.50,-0.03),0.009,M.chrome,8);
  /* 4 只箱体弧形吊挂：越往下倾角越大 */
  var W=0.78,H=0.32,D=0.46, angles=[2,8,16,26];
  var p=V(0,2.30,0.30);
  angles.forEach(function(deg){
    var a=deg*DEG;
    var holder=new THREE.Group(); holder.position.copy(p); holder.rotation.x=a; g.add(holder);
    var cab=speakerCabinet(W,H,D,"line",{rigging:true,back:0.92});
    cab.position.set(0,-H/2,-D/2); holder.add(cab);
    var L=H+0.014;
    p=p.clone().add(V(0,-L*Math.cos(a),-L*Math.sin(a)));
  });
  /* 箱间信号线 */
  cable(g,[V(0.2,2.2,-0.22),V(0.3,1.95,-0.3),V(0.22,1.68,-0.3),V(0.3,1.4,-0.26),V(0.42,0.7,-0.4),V(0.7,0.02,-0.55)],0.007);
  dim(g,V(-0.39,0.02,0.62),V(0.39,0.02,0.62),"箱宽 780",0.11,V(0,0.08,0));
  dim(g,V(-0.72,0.98,0.1),V(-0.72,2.30,0.1),"4 只 ≈1.3 m",0.11,V(0.08,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,1.72,0),dist:4.9,
    name:"线阵音响 · 4 只吊挂", dims:"单只 780 × 320 × 460 mm",
    sub:"4 只双 10 寸箱体弧形吊挂，带吊挂架、电动葫芦，示意挂在 400 铝架横梁下，也可以挂雷亚架——雷亚架上面同样能挂灯光、线阵音响。侧面银色弧板是调角度的吊挂件。",
    specs:[["单只箱体","780×320×460 mm"],["单元","双 10″ + 号角高音"],["组合","4 只 / 组"],["吊挂","吊架 + 电动葫芦"],["倾角","2° / 8° / 16° / 26°"],["网罩","冲孔钢网"]],
    note:"<b>摆法：</b>舞台两侧各一组，超低落地补下盘。没吊点就切到「落地式（低音炮底座）」。"};
}

/* 设备航空箱：黑蜂窝板 + 铝包边 + 球形包角 + 蝴蝶锁扣 + 脚轮 */
var _caseTex=null;
function flightCaseMat(){
  if(!_caseTex){
    _caseTex=makeTex(512,512,function(g,w,h){
      g.fillStyle="#232529"; g.fillRect(0,0,w,h);
      var s=13;
      for(var y=0;y<h+s;y+=s){
        var off=((y/s)|0)%2?s/2:0;
        for(var x=-s;x<w+s;x+=s){
          g.beginPath();
          for(var i=0;i<6;i++){
            var a=Math.PI/3*i+Math.PI/6;
            var px=x+off+Math.cos(a)*s*0.46, py=y+Math.sin(a)*s*0.46;
            if(i) g.lineTo(px,py); else g.moveTo(px,py);
          }
          g.closePath();
          g.fillStyle="rgba(255,255,255,0.05)"; g.fill();
          g.strokeStyle="rgba(0,0,0,0.38)"; g.lineWidth=1.3; g.stroke();
        }
      }
      noiseOver(g,w,h,1100,["#33363c","#15171a"],0.25,2);
    });
    _caseTex.wrapS=_caseTex.wrapT=THREE.RepeatWrapping;
  }
  return new THREE.MeshStandardMaterial({map:_caseTex,roughness:0.78,metalness:0.08});
}
function butterflyLatch(parent,x,y,z,ry){
  var g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g);
  rbox(g,0.11,0.14,0.010,0.008,M.steel,0,0,0.004);          /* 锁扣底盘 */
  rbox(g,0.086,0.116,0.012,0.006,M.cabDark,0,0,0.008);      /* 凹槽 */
  box(g,0.058,0.036,0.010,M.chrome,0,0.040,0.016);          /* 上盖扣板 */
  box(g,0.044,0.046,0.008,M.steel,0,0.004,0.015);           /* 拉扣环 */
  cyl(g,0.015,0.018,M.chrome,0,-0.020,0.020,Math.PI/2,0,0,16);
  [-1,1].forEach(function(s){                                 /* 蝴蝶双翼 */
    var wing=rbox(g,0.054,0.025,0.007,0.006,M.chrome,s*0.027,-0.020,0.026);
    wing.rotation.z=s*0.45;
  });
  [[-0.045,0.06],[0.045,0.06],[-0.045,-0.06],[0.045,-0.06]].forEach(function(q){
    put(g,new THREE.SphereGeometry(0.0045,8,6),M.chrome,q[0],q[1],0.010);
  });
}
function caseHandle(parent,x,y,z,ry){
  var g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; parent.add(g);
  rbox(g,0.18,0.115,0.010,0.008,M.steel,0,0,0.004);
  rbox(g,0.155,0.090,0.012,0.006,M.cabDark,0,0,0.008);
  [-0.058,0.058].forEach(function(x){
    box(g,0.020,0.042,0.018,M.chrome,x,0.020,0.014);
    tube(g,V(x,0.018,0.020),V(x,-0.012,0.032),0.006,M.chrome,8);
  });
  tube(g,V(-0.058,-0.012,0.032),V(0.058,-0.012,0.032),0.007,M.chrome,10);
  tube(g,V(-0.042,-0.012,0.032),V(0.042,-0.012,0.032),0.0115,M.rubber,12);
}
function flightCaster(parent,x,z,ry){
  var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; parent.add(g);
  box(g,0.095,0.008,0.095,M.steel,0,0.097,0);               /* 安装底板 */
  cyl(g,0.030,0.016,M.steel,0,0.087,0,0,0,0,18);            /* 万向轴承 */
  [-1,1].forEach(function(s){
    box(g,0.007,0.068,0.10,M.steel,s*0.023,0.058,0.014);    /* 轮叉 */
  });
  cyl(g,0.046,0.032,M.rubber,0,0.046,0.030,0,0,Math.PI/2,28);
  cyl(g,0.017,0.037,M.steel,0,0.046,0.030,0,0,Math.PI/2,16);
  cyl(g,0.007,0.060,M.chrome,0,0.046,0.030,0,0,Math.PI/2,10);
}
function buildFlightCase(w,d,bodyH,baseY,plain){
  var g=new THREE.Group();
  var top=baseY+bodyH, cy=baseY+bodyH/2, seam=top-0.15, t=0.030;
  box(g,w,bodyH,d,flightCaseMat(),0,cy,0);
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    box(g,t,bodyH,t,M.alu,sx*w/2,cy,sz*d/2);                 /* 竖向铝包边 */
  });});
  [baseY+t/2,top-t/2].forEach(function(y){
    [-1,1].forEach(function(sz){ box(g,w,t,t,M.alu,0,y,sz*d/2); });
    [-1,1].forEach(function(sx){ box(g,t,t,d,M.alu,sx*w/2,y,0); });
  });
  [-1,1].forEach(function(sz){                                /* 开盖缝双铝条 */
    box(g,w+0.008,0.044,0.020,M.alu,0,seam,sz*(d/2+0.004));
    box(g,w+0.010,0.006,0.022,M.cabDark,0,seam,sz*(d/2+0.005));
  });
  [-1,1].forEach(function(sx){
    box(g,0.020,0.044,d+0.008,M.alu,sx*(w/2+0.004),seam,0);
    box(g,0.022,0.006,d+0.010,M.cabDark,sx*(w/2+0.005),seam,0);
  });
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    [baseY+0.012,top-0.012].forEach(function(y){              /* 球形金属包角 */
      var b=put(g,new THREE.SphereGeometry(0.043,20,14),M.chrome,sx*w/2,y,sz*d/2);
      b.scale.y=0.92;
    });
  });});
  for(var x=-w/2+0.085;x<w/2-0.04;x+=0.095){                  /* 正面铝条铆钉 */
    [baseY+t/2,seam-0.013,seam+0.013,top-t/2].forEach(function(y){
      put(g,new THREE.SphereGeometry(0.0045,8,6),M.chrome,x,y,d/2+0.016);
    });
  }
  [-1,1].forEach(function(sx){
    for(var y=baseY+0.09;y<top-0.05;y+=0.095)
      put(g,new THREE.SphereGeometry(0.0045,8,6),M.chrome,sx*w/2,y,d/2+0.016);
  });
  butterflyLatch(g,-0.28,seam,d/2+0.012,0);
  butterflyLatch(g, 0.28,seam,d/2+0.012,0);
  butterflyLatch(g, w/2+0.012,seam,0, Math.PI/2);
  butterflyLatch(g,-w/2-0.012,seam,0,-Math.PI/2);
  [-0.28,0.28].forEach(function(x){                           /* 背面铰链 */
    box(g,0.09,0.075,0.014,M.steel,x,seam,-d/2-0.010);
    cyl(g,0.008,0.095,M.chrome,x,seam,-d/2-0.020,0,0,Math.PI/2,10);
  });
  caseHandle(g, w/2+0.004,baseY+bodyH*0.40,0, Math.PI/2);
  caseHandle(g,-w/2-0.004,baseY+bodyH*0.40,0,-Math.PI/2);
  var stencil=plain?{castShadow:false}:put(g,new THREE.PlaneGeometry(0.30,0.082),
    new THREE.MeshStandardMaterial({transparent:true,roughness:0.8,metalness:0,
      map:makeTex(512,140,function(c,cw,ch){
        c.clearRect(0,0,cw,ch);
        c.font="700 76px 'PingFang SC','Microsoft YaHei',sans-serif";
        c.textAlign="center"; c.textBaseline="middle";
        c.fillStyle="rgba(226,230,236,0.82)";
        c.fillText("线 阵 音 响",cw/2,ch/2+2);
      })}),
    0,baseY+bodyH*0.40,d/2+0.003);
  stencil.castShadow=false;
  flightCaster(g,-w/2+0.10, d/2-0.09, 0.35);
  flightCaster(g, w/2-0.10, d/2-0.09,-0.22);
  flightCaster(g,-w/2+0.10,-d/2+0.09,-0.15);
  flightCaster(g, w/2-0.10,-d/2+0.09, 0.28);
  return g;
}

/* 大低音炮箱体（按用户图）：黑色方箱、正面整面蜂窝网罩、
   银色包边、侧面提手凹槽。约 820×640×680（推算待确认）。 */
function subwooferCabinet(){
  var g=new THREE.Group(), W=0.82,H=0.62,D=0.68, base=0.02;
  [[-0.34,0.26],[0.34,0.26],[-0.34,-0.26],[0.34,-0.26]].forEach(function(q){
    cyl(g,0.028,0.02,M.rubber,q[0],0.01,q[1],0,0,0,12);
  });
  box(g,W,H,D,M.cab,0,base+H/2,0);
  box(g,W-0.012,H-0.012,0.012,M.cabDark,0,base+H/2,D/2+0.002);
  var gr=put(g,new THREE.PlaneGeometry(W-0.035,H-0.035),
    new THREE.MeshStandardMaterial({map:grilleTexture("sub"),roughness:0.62,metalness:0.45}),
    0,base+H/2,D/2+0.010);
  gr.castShadow=false;
  [-1,1].forEach(function(sd){
    box(g,0.018,H,0.018,M.alu,sd*(W/2-0.004),base+H/2,D/2-0.004);   /* 银色包边 */
    box(g,0.018,H,0.018,M.alu,sd*(W/2-0.004),base+H/2,-D/2+0.004);
    box(g,0.014,0.016,D,M.alu,sd*(W/2-0.002),base+H-0.004,0);
    [0.16,-0.18].forEach(function(z){                                /* 侧面提手凹槽 */
      rbox(g,0.016,0.19,0.115,0.03,M.cabDark,sd*(W/2+0.002),base+H*0.52,z);
      tube(g,V(sd*(W/2+0.012),base+H*0.52+0.055,z),V(sd*(W/2+0.012),base+H*0.52-0.055,z),0.011,M.blackMetal,10);
    });
  });
  box(g,W,0.016,0.018,M.alu,0,base+H-0.004,D/2-0.004);
  box(g,0.16,0.12,0.01,M.cabDark,0,base+H*0.4,-D/2-0.003);          /* 背板接口 */
  [-0.04,0.04].forEach(function(x){
    cyl(g,0.017,0.016,M.plastic2,x,base+H*0.4,-D/2-0.008,Math.PI/2,0,0,14);
  });
  g.userData.top=base+H;
  return g;
}
/* 落地式线阵（按用户图）：低音炮打底，4 只线阵朝外弧——
   下箱微前倾、上箱后倾，正面成外凸弧线。单件与组件共用。 */
function lineGroundStack(){
  var g=new THREE.Group();
  var sub=subwooferCabinet(); g.add(sub);
  var top=sub.userData.top;
  box(g,0.80,0.008,0.50,M.rubber,0,top+0.004,0.05);
  var p=V(0,top+0.008,0.30);
  [4,0,-5,-11].forEach(function(deg){
    var a=deg*DEG, holder=new THREE.Group();
    holder.position.copy(p); holder.rotation.x=a; g.add(holder);
    var cab=speakerCabinet(0.78,0.32,0.46,"line",{rigging:true,back:0.92});
    cab.position.set(0,0.16,-0.23); holder.add(cab);
    p=p.clone().add(V(0,0.328*Math.cos(a),0.328*Math.sin(a)));
  });
  return g;
}
function buildLineArrayGround(){
  var g=lineGroundStack();
  cable(g,[V(0.16,1.80,-0.24),V(0.27,1.46,-0.32),V(0.18,1.10,-0.30),
           V(0.28,0.74,-0.37),V(0.56,0.02,-0.56),V(0.88,0.012,-0.38)],0.007);
  dim(g,V(-0.41,0.02,0.62),V(0.41,0.02,0.62),"低音炮 820",0.11,V(0,0.08,0));
  dim(g,V(-0.70,0,0.1),V(-0.70,1.94,0.1),"总高 ≈1.95 m",0.11,V(0.08,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,1.0,0),dist:3.9,
    name:"线阵音响 · 落地式（低音炮底座）", dims:"4 只朝外弧 + 低音炮 · 总高 ≈1.95 m",
    sub:"按实物图：下面一只大低音炮箱体（整面蜂窝网罩、银色包边、侧面提手），上面叠 4 只线阵，整体朝外弧——下箱微前倾、上箱后倾。没吊点的场子就这么落地摆。",
    specs:[["线阵箱体","780×320×460 mm ×4"],["低音炮","约 820×640×680 mm（推算待确认）"],
      ["弧形","朝外弧 · 下前倾上后倾"],["网罩","正面蜂窝网罩"],["总高","≈1.95 m"]],
    note:"<b>摆法：</b>舞台两侧各一组，箱体插销锁好、户外加绑带固定。低音炮尺寸按图推算，你们箱子实际尺寸告诉我再改准。"};
}

function buildFullRange(){
  var g=new THREE.Group();
  /* 直接落地：箱底四只橡胶脚，不用支架 */
  [[-0.17,0.15],[0.17,0.15],[-0.14,-0.15],[0.14,-0.15]].forEach(function(q){
    cyl(g,0.023,0.018,M.rubber,q[0],0.009,q[1],0,0,0,14);
  });
  var cab=speakerCabinet(0.46,0.70,0.42,"full",{back:0.78,handleY:0.08});
  cab.position.set(0,0.368,0); g.add(cab);
  cable(g,[V(0.04,0.25,-0.22),V(0.18,0.10,-0.34),V(0.42,0.012,-0.46),V(0.72,0.012,-0.30)],0.007);
  dim(g,V(-0.23,0.02,0.44),V(0.23,0.02,0.44),"箱宽 460",0.085,V(0,0.07,0));
  dim(g,V(-0.40,0.018,0),V(-0.40,0.718,0),"箱高 700",0.085,V(0.07,0,0),V(-0.04,0,0));
  return {group:g,target:V(0,0.36,0),dist:2.05,
    name:"全频音响 · 单 15 寸", dims:"箱体 460 × 700 × 420 mm · 落地",
    sub:"单 15 寸全频箱直接放在地面上，不用架子。号角高音在上、低音在下，冲孔钢网罩，小活动主力。",
    specs:[["箱体","460×700×420 mm"],["单元","15″ 低音 + 号角高音"],["箱体形状","梯形（前宽后窄）"],["摆放","直接落地"],["接口","双 NL4"],["重量","约 24 kg"]],
    note:"<b>摆法：</b>舞台两侧各一只落地，箱口对观众。100 人内场子一对够用，要抬高就垫航空箱。"};
}

function buildMonitor(){
  var g=new THREE.Group();
  /* 舞台地面示意 */
  var skirtF=skirtMat(1.5), skirtS=skirtMat(1.1);
  var deck=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.36,1.1),
    [skirtS,skirtS,M.cabDark,M.cabDark,skirtF,skirtF]);
  deck.position.y=0.18; deck.castShadow=true; deck.receiveShadow=true; g.add(deck);
  var top=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.04,1.1),
    [M.carpetSide,M.carpetSide,M.greyCarpet,M.carpetSide,M.carpetSide,M.carpetSide]);
  top.position.y=0.38; top.castShadow=true; top.receiveShadow=true; g.add(top);
  /* 楔形箱体：弧面网罩（对照实物侧面曲线） */
  var W=0.60, mon=new THREE.Group(); mon.position.set(0,0.40,0.08); g.add(mon);
  var shape=new THREE.Shape();
  shape.moveTo(-0.23,0); shape.lineTo(0.25,0); shape.lineTo(0.25,0.055);
  shape.quadraticCurveTo(0.235,0.30,-0.06,0.375);
  shape.lineTo(-0.23,0.375); shape.closePath();
  var geo=new THREE.ExtrudeGeometry(shape,{depth:W-0.02,bevelEnabled:true,
    bevelThickness:0.01,bevelSize:0.01,bevelSegments:2,curveSegments:20});
  var body=new THREE.Mesh(geo,M.cab);
  body.rotation.y=-Math.PI/2; body.position.x=(W-0.02)/2;
  body.castShadow=true; body.receiveShadow=true; mon.add(body);
  /* 沿曲线铺网罩 */
  var curve=new THREE.QuadraticBezierCurve(
    new THREE.Vector2(0.25,0.055),new THREE.Vector2(0.235,0.30),new THREE.Vector2(-0.06,0.375));
  var N=18, pos=[],uvs=[],idx=[];
  for(var i=0;i<=N;i++){
    var t=i/N, pt=curve.getPoint(t), tan=curve.getTangent(t);
    var nx=tan.y, ny=-tan.x, nl=Math.hypot(nx,ny); nx/=nl; ny/=nl;
    if(nx<0&&ny<0){nx=-nx;ny=-ny;}
    var zz=pt.x+nx*0.012, yy=pt.y+ny*0.012;
    pos.push(-W/2+0.025,yy,zz, W/2-0.025,yy,zz);
    uvs.push(0,t, 1,t);
    if(i<N){ var a2=i*2; idx.push(a2,a2+1,a2+2, a2+1,a2+3,a2+2); }
  }
  var gg=new THREE.BufferGeometry();
  gg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  gg.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
  gg.setIndex(idx); gg.computeVertexNormals();
  var grille=new THREE.Mesh(gg,new THREE.MeshStandardMaterial({
    map:grilleTexture("monitor"),roughness:0.62,metalness:0.45,side:THREE.DoubleSide}));
  mon.add(grille);
  [-1,1].forEach(function(s){            /* 侧面把手孔 + 倒相孔 */
    cyl(mon,0.045,0.015,M.cabDark,s*(W/2+0.002),0.13,-0.10,0,0,Math.PI/2,20);
    rbox(mon,0.015,0.06,0.15,0.008,M.cabDark,s*(W/2+0.002),0.26,-0.12);
  });
  box(mon,0.13,0.10,0.01,M.cabDark,0.15,0.14,-0.238);
  [-0.032,0.032].forEach(function(dx){
    cyl(mon,0.016,0.016,M.plastic2,0.15+dx,0.14,-0.245,Math.PI/2,0,0,14);
  });
  cable(g,[V(0.15,0.54,-0.18),V(0.45,0.42,-0.35),V(0.65,0.41,-0.28),V(0.78,0.2,-0.42)],0.007);
  dim(g,V(-0.30,0.41,0.62),V(0.30,0.41,0.62),"箱宽 600",0.09,V(0,0.07,0));
  dim(g,V(-0.52,0.40,-0.1),V(-0.52,0.775,-0.1),"高 375",0.09,V(0.07,0,0),V(-0.04,0,0));
  return {group:g,target:V(0,0.48,0),dist:2.5,
    name:"返听音响 · 12 寸楔形", dims:"600 × 480 × 375 mm",
    sub:"楔形监听箱斜面朝上，弧面钢网罩，放在舞台前沿对着演员。歌手、主持听自己的声音靠它。",
    specs:[["箱体","600×480×375 mm"],["单元","12″ 低音 + 号角高音"],["形状","楔形 弧面网罩"],["仰角","约 45°"],["接口","双 NL4"],["重量","约 18 kg"]],
    note:"<b>摆法：</b>舞台前沿一排，斜面对演员、背对观众。图里转过来是为了看清网罩。"};
}

/* ================================================================
   素材 7 · 展陈广告（展架 / 道旗 / A字板 / 气拱门 / 空飘）
   尺寸按本地常用规格：展架画面 80×180、道旗总高 5m（旗面
   1.2×3.5）、A字板 2×1m、气拱门跨度 12m 高 6m、空飘气球
   Ø1.5m + 条幅 8m + 绳 5m。
   用户定版：所有画面文字都不要、后期再加——全部素材画面面
   空白哑光（气拱门纯红、道旗纯色、空飘红条幅），各留替换位。
   ================================================================ */
/* 布面：上沿固定、越往下波纹越大 */
function cloth(w,h,tex,amp){
  var geo=new THREE.PlaneGeometry(w,h,24,20);
  var p=geo.attributes.position;
  for(var i=0;i<p.count;i++){
    var x=p.getX(i), y=p.getY(i), t=(h/2-y)/h;
    p.setZ(i,(Math.sin((x/w+0.5)*Math.PI*3.2)*0.75+Math.sin((x/w+0.5)*Math.PI*7+t*2)*0.25)*amp*(0.15+0.85*t));
  }
  geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,roughness:0.88,metalness:0,side:THREE.DoubleSide}));
  m.castShadow=true; m.receiveShadow=true;
  return m;
}
var redFabric=new THREE.MeshStandardMaterial({color:0xb51d24,roughness:0.48,metalness:0});
var goldFabric=new THREE.MeshStandardMaterial({color:0xd9a83f,roughness:0.5,metalness:0.15});
var greyPE=new THREE.MeshStandardMaterial({color:0x777d85,roughness:0.75,metalness:0});
var ropeMat=new THREE.MeshStandardMaterial({color:0x3a3e44,roughness:0.9,metalness:0});

/* 丽屏画面贴图替换位：用户发画面图后把纹理赋给 LIPING_ARTWORK
   即可整张替换正面；为 null 时是空白 KT 板。 */
var LIPING_ARTWORK=null;
var lipingBlack=new THREE.MeshStandardMaterial({color:0x181a1e,metalness:0.45,roughness:0.42});
var ktBlank=new THREE.MeshStandardMaterial({color:0xf1f1ec,metalness:0,roughness:0.92});

/* 美式丽屏 B093T（按实物图）：黑色铁质细边框包住 KT 板四边，
   底部整块黑色平板底座，没有支脚、没有后斜撑。H 为画面高（米）。 */
function buildLiping(H){
  H=H||1.8;
  var g=new THREE.Group();
  var W=0.80, frameT=0.022, frameD=0.036, baseH=0.05;
  var panelBottom=baseH+0.025, panelTop=panelBottom+H, cy=panelBottom+H/2;
  /* 整块黑色平板底座：长方形扁平，前后有进深 */
  rbox(g,0.87,baseH,0.35,0.008,lipingBlack,0,baseH/2,0);
  /* KT 板（空白），板面略凹进黑框 */
  box(g,W,H,0.006,ktBlank,0,cy,0);
  var face=put(g,new THREE.PlaneGeometry(W,H),
    LIPING_ARTWORK?new THREE.MeshStandardMaterial({map:LIPING_ARTWORK,roughness:0.6}):ktBlank,
    0,cy,0.0045);
  face.castShadow=false;
  /* 黑色铁质边框：两侧竖框插进底座，上下横框收口 */
  var uprightH=panelTop+frameT-baseH;
  [-1,1].forEach(function(s){
    box(g,frameT,uprightH,frameD,lipingBlack,s*(W/2+frameT/2),baseH+uprightH/2,0);
  });
  box(g,W+frameT*2,frameT,frameD,lipingBlack,0,panelTop+frameT/2,0);
  box(g,W+frameT*2,frameT,frameD,lipingBlack,0,panelBottom-frameT/2,0);
  var cm=Math.round(H*100), totalH=panelTop+frameT;
  dim(g,V(-0.40,0.02,0.46),V(0.40,0.02,0.46),"画面宽 800",0.11,V(0,0.08,0));
  dim(g,V(-0.68,panelBottom,0),V(-0.68,panelTop,0),"画面高 "+(cm*10),0.11,V(0.08,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,cy,0),dist:H<=1.8?3.7:4.05,
    name:"丽屏展架 · 80×"+cm, dims:"画面 800 × "+(cm*10)+" mm · 黑框平板底座",
    sub:"美式丽屏 B093T：黑色铁质细边框包住 KT 板，底部整块黑色平板底座，没有支脚和斜撑。画面先留空白，发图即可整张替换。",
    specs:[["型号","美式丽屏 B093T"],["规格","80×180 / 80×200 cm"],["边框","铁质 · 黑色"],["画面材质","KT 板（空白待替换）"],["底座","整块黑色平板底座"],["总高","约 "+totalH.toFixed(2)+" m"]],
    note:"<b>摆法：</b>平板底座直接落地，商场、学校、银行、展会签到处和通道两侧一字排开。需要画面时发图过来，贴到 KT 板面上。"};
}

/* 门型展架画面贴图替换位：与丽屏一致，用户发画面图后把纹理赋给
   MENXING_ARTWORK 即可整张替换；为 null 时是空白 KT/喷绘面。 */
var MENXING_ARTWORK=null;
var blankBannerTex=makeTex(512,1152,function(g,w,h){
  g.fillStyle="#f4f4ef"; g.fillRect(0,0,w,h);
  g.strokeStyle="rgba(90,96,106,0.20)"; g.lineWidth=3; g.strokeRect(4,4,w-8,h-8);
});
var menWhite=new THREE.MeshStandardMaterial({color:0xf8f8f6,metalness:0.15,roughness:0.32});
var menBaseWhite=new THREE.MeshStandardMaterial({color:0xe4e6e2,metalness:0.38,roughness:0.38});
var menCapGrey=new THREE.MeshStandardMaterial({color:0xc6c9cd,metalness:0.1,roughness:0.5});

/* 门型展架（按用户造型）：整体白色，顶部两角明显圆弧过渡，
   画面 180×80 先留空白；底座为带斜坡的铁质底座（用户确认，
   不是注水底座）。 */
function buildMenxing(){
  var g=new THREE.Group();
  var fz=-0.03, tubeR=0.0145, arcR=0.16, arcY=1.96, topY=arcY+arcR;
  /* 带斜坡的铁质底座：扁平铁板，前后斜面过渡到中间平面 */
  var baseShape=new THREE.Shape();
  baseShape.moveTo(-0.20,0); baseShape.lineTo(0.20,0);
  baseShape.lineTo(0.095,0.060); baseShape.lineTo(-0.095,0.060);
  baseShape.closePath();
  var ironBase=new THREE.Mesh(new THREE.ExtrudeGeometry(baseShape,
    {depth:0.96,bevelEnabled:true,bevelThickness:0.006,bevelSize:0.006,bevelSegments:2}),
    menBaseWhite);
  ironBase.rotation.y=Math.PI/2; ironBase.position.x=-0.48;
  ironBase.castShadow=true; ironBase.receiveShadow=true; g.add(ironBase);
  box(g,0.90,0.008,0.175,menCapGrey,0,0.066,0);                  /* 顶面加强板 */
  [-0.40,-0.14,0.14,0.40].forEach(function(x){                   /* 底座螺丝 */
    cyl(g,0.009,0.008,M.steel,x,0.072,0.062,0,0,0,10);
    cyl(g,0.009,0.008,M.steel,x,0.072,-0.062,0,0,0,10);
  });
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){       /* 橡胶脚垫 */
    cyl(g,0.026,0.010,M.rubber,sx*0.42,0.004,sz*0.15,0,0,0,14);
  });});
  /* 白色门型框架：两侧立杆 + 顶部两角圆弧 + 顶横杆 + 下横杆 */
  [-1,1].forEach(function(s){
    tube(g,V(s*0.44,0.06,fz),V(s*0.44,arcY,fz),tubeR,menWhite,14);
    cyl(g,0.027,0.085,menCapGrey,s*0.44,0.105,fz,0,0,0,14);  /* 焊接插杆座 */
    /* 圆弧角：四分之一圆环，立杆平滑弯到顶横杆 */
    put(g,new THREE.TorusGeometry(arcR,tubeR,12,28,Math.PI/2),menWhite,
        s*(0.44-arcR),arcY,fz,0,0,s>0?0:Math.PI/2);
  });
  tube(g,V(-(0.44-arcR),topY,fz),V(0.44-arcR,topY,fz),tubeR,menWhite,14);
  tube(g,V(-0.44,0.17,fz),V(0.44,0.17,fz),0.011,menWhite,12);
  /* 空白画面 0.8×1.8，正面干净；弹簧钩只在画面背面（上钩挂圆弧段） */
  var banner=cloth(0.80,1.80,MENXING_ARTWORK||blankBannerTex,0.008);
  banner.position.set(0,1.10,0.005); g.add(banner);
  [-1,1].forEach(function(sx){
    var arcPt=V(sx*(0.44-arcR+arcR*Math.SQRT1_2),arcY+arcR*Math.SQRT1_2,fz);
    tube(g,V(sx*0.37,1.97,-0.014),arcPt,0.0035,M.chrome,8);
    tube(g,V(sx*0.37,0.23,-0.014),V(sx*0.43,0.17,fz),0.0035,M.chrome,8);
  });
  dim(g,V(-0.40,0.02,0.55),V(0.40,0.02,0.55),"画面宽 800",0.11,V(0,0.08,0));
  dim(g,V(-0.70,0.20,0),V(-0.70,2.0,0),"画面高 1800",0.11,V(0.08,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,1.05,0),dist:4.1,
    name:"门型展架 · 180×80", dims:"画面 800 × 1800 mm · 白色圆弧角框架",
    sub:"整体白色门型框架，顶部两个角是圆弧过渡，画面先留空白，发图即可整张替换。底下是带斜坡的铁质底座，前后斜面过渡、扁平贴地。",
    specs:[["画面","800×1800 mm"],["框架","白色 · 顶部圆弧角"],["画面材质","KT / 喷绘面（空白待替换）"],["挂画","背面弹簧钩 · 正面干净"],["底座","铁质斜坡底座"],["总高","约 2.13 m"]],
    note:"<b>摆法：</b>铁底座自带分量直接落地，斜坡面防绊脚；画面留空白，需要时发图过来贴上。"};
}

/* 道旗旗面贴图替换位：后期把画面纹理赋给 DAOQI_ARTWORK；为 null 时纯红空白。 */
var DAOQI_ARTWORK=null;
var blankFlagTex=makeTex(256,768,function(g,w,h){
  g.fillStyle="#b51d24"; g.fillRect(0,0,w,h);
  g.strokeStyle="rgba(70,6,8,0.35)"; g.lineWidth=4; g.strokeRect(4,4,w-8,h-8);
});
function buildDaoqi(){
  var g=new THREE.Group(), px=-0.55;
  /* 灰色 PE 注水底座 780×780×180 */
  rbox(g,0.78,0.18,0.78,0.05,greyPE,px,0.09,0);
  rbox(g,0.52,0.05,0.52,0.02,greyPE,px,0.19,0);
  cyl(g,0.055,0.04,M.plastic2,px+0.24,0.20,0.22,0,0,0,20);
  cyl(g,0.042,0.025,M.orange,px+0.24,0.23,0.22,0,0,0,20);
  cyl(g,0.07,0.12,M.plastic2,px,0.24,0,0,0,0,20);
  /* 四根支撑杆 */
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    tube(g,V(px+sx*0.33,0.16,sz*0.33),V(px,1.12,0),0.0135,M.alu,10);
  });});
  /* 铝合金伸缩旗杆，总高 5m */
  tube(g,V(px,0.15,0),V(px,1.85,0),0.027,M.alu,16);
  tube(g,V(px,1.85,0),V(px,3.45,0),0.022,M.alu,14);
  tube(g,V(px,3.45,0),V(px,5.0,0),0.017,M.alu,14);
  [1.85,3.45].forEach(function(y){ cyl(g,0.034,0.09,M.plastic2,px,y,0,0,0,0,16); });
  put(g,new THREE.SphereGeometry(0.035,14,10),M.plastic2,px,5.02,0);
  /* 顶部横杆 1.2m + 旗面 1.2×3.5 */
  tube(g,V(px,4.92,0),V(px+1.22,4.92,0),0.011,M.alu,12);
  cyl(g,0.035,0.10,M.plastic2,px,4.92,0,0,0,0,14);
  var flag=cloth(1.20,3.50,DAOQI_ARTWORK||blankFlagTex,0.07);
  flag.position.set(px+0.62,4.88-1.75,0); g.add(flag);
  tube(g,V(px+0.04,1.42,0),V(px,1.42,0),0.006,ropeMat,8);     /* 下角系绳 */
  dim(g,V(-1.35,0,0),V(-1.35,5.0,0),"总高 5.0 m",0.24,V(0.16,0,0),V(-0.08,0,0));
  dim(g,V(px+0.02,0.03,0.72),V(px+1.22,0.03,0.72),"旗面 1.2×3.5 m",0.22,V(0,0.14,0));
  return {group:g,target:V(-0.05,2.45,0),dist:8.6,
    name:"注水道旗 · 5 米", dims:"总高 5.0 m · 旗面 1.2 × 3.5 m",
    sub:"灰色注水底座、四根支撑杆、铝合金伸缩旗杆，顶部横杆挑着竖幅旗面。旗面纯红空白，文字后期再加。",
    specs:[["总高","5.0 m"],["旗面","1.2×3.5 m（空白待加字）"],["旗杆","铝合金伸缩杆"],["横杆","1.2 m"],["底座","780×780×180 mm 注水"]],
    note:"<b>摆法：</b>入场通道两侧对排，间隔 5–10 米一面；底座灌满水，旗面朝来车方向，大风降杆。"};
}

/* A字板画面贴图替换位：后期把画面纹理赋给 ABOARD_ARTWORK（双面同图）；
   为 null 时双面空白。 */
var ABOARD_ARTWORK=null;
function buildABoard(){
  var g=new THREE.Group(), ang=0.285;
  function panel(){
    var p=new THREE.Group();
    box(p,2.0,1.0,0.025,new THREE.MeshStandardMaterial({color:0xdfe1e3,roughness:0.85}),0,0,0);
    var f=put(p,new THREE.PlaneGeometry(1.92,0.92),
      ABOARD_ARTWORK?new THREE.MeshStandardMaterial({map:ABOARD_ARTWORK,roughness:0.6}):ktBlank,0,0,0.015);
    f.castShadow=false;
    [-1,1].forEach(function(s){
      box(p,0.035,1.04,0.035,M.blackMetal,s*1.0,0,0);
      box(p,2.04,0.035,0.035,M.blackMetal,0,s*0.5,0);
      box(p,0.06,0.035,0.06,M.rubber,s*1.0,-0.535,0);         /* 脚垫 */
    });
    return p;
  }
  var front=panel(); front.position.set(0,0.50,0.145); front.rotation.x=-ang; g.add(front);
  var backHolder=new THREE.Group(); backHolder.rotation.y=Math.PI; g.add(backHolder);
  var back=panel(); back.position.set(0,0.50,0.145); back.rotation.x=-ang; backHolder.add(back);
  [-0.7,0,0.7].forEach(function(x){                            /* 顶部铰链 */
    cyl(g,0.022,0.20,M.steel,x,1.005,0,0,0,Math.PI/2,14);
  });
  [-1,1].forEach(function(s){                                  /* 侧面撑杆 */
    tube(g,V(s*0.94,0.46,-0.17),V(s*0.94,0.46,0.17),0.009,M.steel,10);
    [-1,1].forEach(function(d){ put(g,new THREE.SphereGeometry(0.018,10,8),M.blackMetal,s*0.94,0.46,d*0.17); });
  });
  dim(g,V(-1.0,0.02,0.68),V(1.0,0.02,0.68),"2.0 m",0.14,V(0,0.1,0));
  dim(g,V(1.22,0.03,0.30),V(1.22,0.99,0.02),"板高 1.0 m",0.14,V(0.1,0,0),V(0.08,0,0.05));
  return {group:g,target:V(0,0.5,0),dist:4.4,
    name:"A字板 · 2×1 米", dims:"双面 2.0 × 1.0 m",
    sub:"两块展板顶部铰链连成 A 字，两面空白待加字，侧面撑杆定住张开角度。路边、通道、停车场导视最常用。",
    specs:[["单面","2.0×1.0 m"],["形式","A 字形双面"],["连接","顶部铰链 ×3"],["支撑","两侧撑杆"],["画面","空白待加字（喷绘 / KT 板）"]],
    note:"<b>摆法：</b>沿路一排、两面都看得见；大风天降低重心或压沙袋，收场合起来平放叠运。"};
}

/* 气拱门弧面贴字替换位：文字后面加——把透明底文字纹理（横向排字）
   赋给 ARCH_TEXT_TEXTURE，即可沿正面弧面贴上；为 null 时纯红无字。 */
var ARCH_TEXT_TEXTURE=null;
var archRed=new THREE.MeshStandardMaterial({color:0xd42020,metalness:0,roughness:0.42});
var archSeam=new THREE.MeshStandardMaterial({color:0xa81515,metalness:0,roughness:0.55});
/* 沿弧面的贴字带：u 沿弧长（左→右），v 径向（内→外），贴在管体正面 */
function archTextBand(R,tubeR,tex){
  var N=72, a0=160*DEG, a1=20*DEG;
  var rows=[-0.78,-0.39,0,0.39,0.78];   /* 径向分行，z 跟管体曲面走 */
  var pos=[],uv=[],idx=[];
  for(var i=0;i<=N;i++){
    var t=a0+(a1-a0)*i/N, c=Math.cos(t), sn=Math.sin(t);
    rows.forEach(function(f,j){
      var d=f*tubeR;
      pos.push((R+d)*c,(R+d)*sn,Math.sqrt(tubeR*tubeR-d*d)+0.012);
      uv.push(i/N,j/(rows.length-1));
    });
    if(i<N) for(var j=0;j<rows.length-1;j++){
      var k=i*rows.length+j;
      idx.push(k,k+1,k+rows.length, k+1,k+rows.length+1,k+rows.length);
    }
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return new THREE.Mesh(geo,new THREE.MeshStandardMaterial(
    {map:tex,transparent:true,roughness:0.5,metalness:0,polygonOffset:true,polygonOffsetFactor:-2}));
}

/* 红色气拱门（按参考图）：纯红色半圆弧形充气管，整根圆弧两端
   落地，无直柱段、无横幅、无文字，只有轻微分段缝线。 */
function buildArch(){
  var g=new THREE.Group();
  var tubeR=0.55, R=6.0-tubeR;      /* 外跨 12m、总高 6m 的半圆 */
  var body=put(g,new THREE.TorusGeometry(R,tubeR,26,110,Math.PI),archRed,0,0,0);
  body.castShadow=true; body.receiveShadow=true;
  [-1,1].forEach(function(s){       /* 两端落地封口 */
    put(g,new THREE.CircleGeometry(tubeR,26),archRed,s*R,0.002,0,-Math.PI/2,0,0);
  });
  for(var i=1;i<18;i++){            /* 充气分段缝线：每 10° 一道 */
    var t=Math.PI*i/18;
    var ring=put(g,new THREE.TorusGeometry(tubeR+0.002,0.011,8,36),archSeam,
                 R*Math.cos(t),R*Math.sin(t),0);
    ring.quaternion.setFromUnitVectors(V(0,0,1),V(-Math.sin(t),Math.cos(t),0));
    ring.castShadow=false;
  }
  if(ARCH_TEXT_TEXTURE) g.add(archTextBand(R,tubeR,ARCH_TEXT_TEXTURE));
  dim(g,V(-6.0,0.04,1.7),V(6.0,0.04,1.7),"跨度 12.0 m",0.44,V(0,0.3,0));
  dim(g,V(-6.85,0,0),V(-6.85,6.0,0),"高 6.0 m",0.44,V(0.3,0,0),V(-0.12,0,0));
  return {group:g,target:V(0,2.75,0),dist:18.5,
    name:"红色气拱门 · 12 米", dims:"跨度 12.0 m · 高 6.0 m · 半圆弧",
    sub:"纯红色半圆弧形充气管，整根圆弧两端落地，没有直柱和横幅，表面只有轻微分段缝线。文字先不打，后面沿弧面加。",
    specs:[["跨度","12.0 m"],["高度","6.0 m"],["管径","约 1.1 m"],["造型","半圆弧 · 整根落地"],["文字","未打（弧面贴字位已预留）"]],
    note:"<b>摆法：</b>入口正中；现场配鼓风机持续送风、拉绳压配重，模型只留拱门本体。大风天放气收起，别硬撑。"};
}

/* 空飘条幅贴图替换位：后期把条幅文字纹理赋给 BALLOON_BANNER_ARTWORK；
   为 null 时空白条幅。 */
var BALLOON_BANNER_ARTWORK=null;

/* 空飘（用户定规格 + 结构参考图）：红色灯笼式扁圆气球直径 1.5m，
   竖向分瓣纹理、底部一圈黄色穗子；下方三角吊架接 8m 红色竖条幅
   （空白红面、无字），条幅底部三角绳汇到一条 5m 绳子，
   下端锚固灰色水泥块配重。 */
var lanternTex=makeTex(1024,512,function(g,w,h){
  var lobes=16, lw=w/lobes;
  for(var i=0;i<lobes;i++){
    var gr=g.createLinearGradient(i*lw,0,(i+1)*lw,0);
    gr.addColorStop(0,"#a81313"); gr.addColorStop(0.5,"#e02c1e"); gr.addColorStop(1,"#a81313");
    g.fillStyle=gr; g.fillRect(i*lw,0,lw+1,h);
    g.fillStyle="rgba(110,4,4,0.65)"; g.fillRect(i*lw-1.5,0,3,h);   /* 分瓣缝线 */
  }
});
var tasselYellow=new THREE.MeshStandardMaterial({color:0xf2b01e,roughness:0.8,metalness:0});
var tasselOrange=new THREE.MeshStandardMaterial({color:0xe08a0c,roughness:0.8,metalness:0});
function buildBalloon(){
  var g=new THREE.Group();
  var ballR=0.75, bannerTop=13.0, bannerBottom=5.0;   /* 条幅 8m，绳 5m */
  var ballY=14.05;                                     /* 扁圆球顶约 14.6m */
  /* 红色灯笼式扁圆气球 Ø1.5m，竖向分瓣 */
  var ball=put(g,new THREE.SphereGeometry(ballR,44,30),
    new THREE.MeshStandardMaterial({map:lanternTex,roughness:0.38,metalness:0}),0,ballY,0);
  ball.scale.y=0.75;
  cyl(g,0.07,0.07,redFabric,0,ballY+0.58,0,0,0,0,14);          /* 球顶小帽 */
  /* 底部收口圈 + 一圈黄色穗子流苏 */
  cyl(g,0.27,0.08,tasselOrange,0,13.52,0,0,0,0,24);
  [0.26,0.17].forEach(function(r,ring){
    var n=ring?24:36;
    for(var i=0;i<n;i++){
      var a=i/n*Math.PI*2+ring*0.13;
      var len=0.20+0.06*Math.abs(Math.sin(i*2.7+ring));
      tube(g,V(Math.cos(a)*r,13.50,Math.sin(a)*r),
             V(Math.cos(a)*(r+0.05),13.50-len,Math.sin(a)*(r+0.05)),
             0.013,(i+ring)%2?tasselYellow:tasselOrange,6);
    }
  });
  /* 三角吊架：球下吊点分两绳接条幅顶部两角 */
  tube(g,V(0,13.52,0),V(0,13.26,0),0.011,ropeMat,8);
  tube(g,V(-0.44,bannerTop,0),V(0.44,bannerTop,0),0.014,M.galvDark,10);
  [-1,1].forEach(function(s){
    tube(g,V(0,13.26,0),V(s*0.40,bannerTop,0),0.010,ropeMat,8);
  });
  /* 空白红色竖条幅 0.8×8.0m，无字 */
  var banner=cloth(0.80,8.0,BALLOON_BANNER_ARTWORK||blankFlagTex,0.06);
  banner.position.set(0,(bannerTop+bannerBottom)/2,0); g.add(banner);
  tube(g,V(-0.42,bannerBottom,0),V(0.42,bannerBottom,0),0.013,M.galvDark,10);
  /* 条幅底部三角绳汇到一条绳子，下端锚固灰色水泥块 */
  [-1,1].forEach(function(s){
    tube(g,V(s*0.38,bannerBottom,0),V(0,4.60,0),0.010,ropeMat,8);
  });
  tube(g,V(0,4.60,0),V(0,0.34,0),0.014,ropeMat,8);
  var cement=new THREE.MeshStandardMaterial({color:0x8b9096,roughness:0.95,metalness:0});
  box(g,0.62,0.30,0.42,cement,0,0.15,0);
  box(g,0.34,0.10,0.26,cement,0,0.35,0);
  put(g,new THREE.TorusGeometry(0.055,0.013,8,18),M.steel,0,0.42,0);
  dim(g,V(-ballR,ballY+0.95,0),V(ballR,ballY+0.95,0),"气球 Ø1.5 m",0.48,V(0,0.3,0));
  dim(g,V(1.35,bannerBottom,0),V(1.35,bannerTop,0),"条幅 8.0 m",0.48,V(0.3,0,0),V(0.18,0,0));
  dim(g,V(1.35,0,0),V(1.35,bannerBottom,0),"绳子 5.0 m",0.48,V(0.3,0,0),V(0.18,0,0));
  return {group:g,target:V(0,7.3,0),dist:27,
    name:"空飘 · 灯笼气球带条幅", dims:"气球 Ø1.5 m · 条幅 8 m · 绳 5 m",
    sub:"红色灯笼式扁圆气球直径 1.5 米，竖向分瓣、底部一圈黄色穗子；三角吊架接 8 米红色竖条幅，条幅下三角绳汇到一条 5 米绳子，锚在灰色水泥块上。条幅空白，文字后期再加。",
    specs:[["气球","Ø1.5 m 灯笼式扁圆 · 黄穗子"],["条幅","0.8×8.0 m 红色空白"],["条幅下绳子","5.0 m"],["总高","约 14.6 m"],["锚固","灰色水泥块配重"]],
    note:"<b>摆法：</b>广场、路口空旷处升空，避开电线和高楼；风大降高或收球，充气和升空按当地规定办。"};
}

/* ================================================================
   素材 8 · 家具场地（桌椅 / 沙发 / 演讲台 / 帐篷篷房 / 铁马 /
   配电箱 / 过线板 / 航空箱）
   用户定版：长条桌默认红色 120cm、圆桌 Ø180cm 红桌布摆餐具、
   贵宾椅默认红椅套、沙发默认奶白色、3×3 帐篷默认红色、
   篷房默认白色、铁马金属色。所有画面无文字，文字后期再加。
   没给的尺寸按租赁常见款推算，规格表注明「推算待确认」。
   ================================================================ */
var velvetTex=makeTex(256,256,function(g,w,h){
  g.fillStyle="#a1161f"; g.fillRect(0,0,w,h);
  noiseOver(g,w,h,5200,["#b8232c","#8a1019","#c23236","#740d15"],0.45,2.2);
});
velvetTex.wrapS=velvetTex.wrapT=THREE.RepeatWrapping;
var redCloth=new THREE.MeshStandardMaterial({map:velvetTex,roughness:0.96,metalness:0,side:THREE.DoubleSide});
var redClothTop=new THREE.MeshStandardMaterial({map:velvetTex,roughness:0.92,metalness:0});
var whiteCloth=new THREE.MeshStandardMaterial({color:0xefece5,roughness:0.96,metalness:0,side:THREE.DoubleSide});
var whiteClothTop=new THREE.MeshStandardMaterial({color:0xf3f0e9,roughness:0.92,metalness:0});
var bowRed=new THREE.MeshStandardMaterial({color:0xa81820,roughness:0.42,metalness:0,side:THREE.DoubleSide});
var bowWhite=new THREE.MeshStandardMaterial({color:0xf7f4ec,roughness:0.46,metalness:0,side:THREE.DoubleSide});
var porcelain=new THREE.MeshStandardMaterial({color:0xf6f4ef,roughness:0.22,metalness:0,side:THREE.DoubleSide});
var glassMat=new THREE.MeshStandardMaterial({color:0xcfe0dd,roughness:0.12,metalness:0,
  transparent:true,opacity:0.42,side:THREE.DoubleSide,depthWrite:false});
var creamLeather=new THREE.MeshStandardMaterial({color:0xdfd0b8,roughness:0.58,metalness:0});
var creamCushion=new THREE.MeshStandardMaterial({color:0xe9dcc4,roughness:0.62,metalness:0});
var tarpWhite=new THREE.MeshStandardMaterial({color:0xf0f0ea,roughness:0.72,metalness:0,side:THREE.DoubleSide});
var canopyRed=new THREE.MeshStandardMaterial({color:0xb01a20,roughness:0.62,metalness:0,side:THREE.DoubleSide});
var canopyFlat=new THREE.MeshStandardMaterial({color:0xb01a20,roughness:0.62,metalness:0,side:THREE.DoubleSide,flatShading:true});
var whitePaint=new THREE.MeshStandardMaterial({color:0xe8eaec,metalness:0.35,roughness:0.4});

function triWave(u){ var f=u-Math.floor(u); return 1-Math.abs(f*2-1); }
/* 竖褶垂布面（几何褶皱，不是贴图假褶） */
function pleatPanel(w,h,mat,pleats,amp){
  pleats=pleats||Math.max(6,Math.round(w*15)); amp=amp||0.035;
  var geo=new THREE.PlaneGeometry(w,h,Math.max(24,pleats*6),4);
  var p=geo.attributes.position;
  for(var i=0;i<p.count;i++){
    var x=p.getX(i), y=p.getY(i), t=(h/2-y)/h;
    p.setZ(i,(triWave((x/w+0.5)*pleats)-0.5)*amp*(0.55+0.45*t));
  }
  geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,mat);
  m.castShadow=true; m.receiveShadow=true;
  return m;
}
/* 四边垂布围一圈（长条桌 / 椅套下摆共用） */
function skirtAround(g,W,D,topY,bottomY,mat){
  var h=topY-bottomY, cy=(topY+bottomY)/2;
  var f=pleatPanel(W,h,mat); f.position.set(0,cy,D/2); g.add(f);
  var b=pleatPanel(W,h,mat); b.position.set(0,cy,-D/2); b.rotation.y=Math.PI; g.add(b);
  var r=pleatPanel(D,h,mat); r.position.set(W/2,cy,0); r.rotation.y=Math.PI/2; g.add(r);
  var l=pleatPanel(D,h,mat); l.position.set(-W/2,cy,0); l.rotation.y=-Math.PI/2; g.add(l);
}

function buildLongTable(L){
  var g=new THREE.Group();
  var W=0.60, H=0.75;
  rbox(g,L+0.07,0.055,W+0.07,0.022,redClothTop,0,H-0.027,0);   /* 红色桌布台面 */
  skirtAround(g,L+0.02,W+0.02,H-0.04,0.025,redCloth);          /* 四边竖褶垂布到近地面 */
  dim(g,V(-L/2,0.02,0.62),V(L/2,0.02,0.62),"长 "+Math.round(L*100)+" cm",0.10,V(0,0.09,0));
  dim(g,V(L/2+0.34,0,0.1),V(L/2+0.34,H,0.1),"高 75",0.10,V(0.09,0,0),V(0.05,0,0));
  dim(g,V(-L/2-0.30,0.02,-W/2),V(-L/2-0.30,0.02,W/2),"宽 60",0.10,V(0,0.09,0));
  return {group:g,target:V(0,0.40,0),dist:L>1.5?3.3:2.7,
    name:"长条桌 · 红色桌布 "+Math.round(L*100)+"cm", dims:Math.round(L*100)+" × 60 × 75 cm",
    sub:"折叠长条桌套红色绒布桌布，四边竖褶垂布垂到近地面，桌腿全遮住。签到、主席台、茶歇台都用它，默认 120 厘米，可切 180。",
    specs:[["长度",Math.round(L*100)+" cm"+(L===1.2?"（默认）":"")],["宽度","60 cm（推算待确认）"],["高度","75 cm（推算待确认）"],["桌布","红色绒布 · 四边垂布"],["可选长度","120 / 180 cm"]],
    note:"<b>待确认：</b>宽 60、高 75 是按租赁常见款推算的，你们本地桌子实际宽高告诉我，我改参数。桌布颜色要换（蓝/白/黑）也说一声。"};
}

function latheFrom(pts,mat,seg){
  var v=pts.map(function(q){ return new THREE.Vector2(q[0],q[1]); });
  var m=new THREE.Mesh(new THREE.LatheGeometry(v,seg||28),mat);
  m.castShadow=true; m.receiveShadow=true;
  return m;
}
function placeSetting(){
  var g=new THREE.Group();
  var plate=latheFrom([[0.001,0.004],[0.055,0.004],[0.075,0.008],[0.112,0.020],[0.117,0.026],
    [0.110,0.027],[0.072,0.013],[0.001,0.010]],porcelain);
  g.add(plate);                                                  /* 骨碟 Ø23 */
  var bowl=latheFrom([[0.001,0.002],[0.030,0.002],[0.033,0.008],[0.052,0.022],[0.062,0.048],
    [0.064,0.055],[0.059,0.055],[0.054,0.040],[0.038,0.018],[0.001,0.014]],porcelain);
  bowl.position.set(-0.095,0,-0.145); g.add(bowl);               /* 饭碗 */
  var spoon=latheFrom([[0.001,0.002],[0.020,0.004],[0.026,0.010],[0.022,0.012],[0.001,0.006]],porcelain,18);
  spoon.scale.z=1.7; spoon.position.set(-0.095,0.030,-0.150); spoon.rotation.x=0.5; g.add(spoon);
  var cup=put(g,new THREE.CylinderGeometry(0.033,0.026,0.075,20,1,true),glassMat,0.085,0.038,-0.150);
  cup.castShadow=false;                                          /* 茶水杯 */
  cyl(g,0.026,0.005,glassMat,0.085,0.003,-0.150,0,0,0,20);
  var wine=new THREE.Group(); wine.position.set(0.165,0,-0.115); g.add(wine);
  cyl(wine,0.030,0.004,glassMat,0,0.002,0,0,0,0,18);
  cyl(wine,0.003,0.075,glassMat,0,0.040,0,0,0,0,8);
  var bowlG=latheFrom([[0.004,0.075],[0.030,0.090],[0.038,0.120],[0.032,0.155],[0.028,0.165]],glassMat,20);
  bowlG.castShadow=false; wine.add(bowlG);                       /* 高脚杯 */
  var chop=new THREE.MeshStandardMaterial({color:0x4a2c18,roughness:0.6,metalness:0});
  [-0.008,0.008].forEach(function(dx){                           /* 筷子搁在碟边 */
    tube(g,V(0.145+dx,0.030,-0.135),V(0.155+dx,0.012,0.105),0.0032,chop,6);
  });
  return g;
}
function buildRoundTable(scheme){
  var g=new THREE.Group();
  var R=0.90, H=0.75;
  cyl(g,R+0.025,0.05,redClothTop,0,H-0.025,0,0,0,0,56);           /* 红桌布台面 */
  var geo=new THREE.CylinderGeometry(R,R+0.035,0.695,144,3,true);
  var p=geo.attributes.position;
  for(var i=0;i<p.count;i++){                                    /* 一圈几何竖褶 */
    var x=p.getX(i), z=p.getZ(i), r=Math.hypot(x,z);
    if(r<0.01) continue;
    var a=Math.atan2(z,x)/(Math.PI*2);
    var nr=r+(triWave(a*42)-0.5)*0.038;
    p.setX(i,x/r*nr); p.setZ(i,z/r*nr);
  }
  geo.computeVertexNormals();
  var skirt=new THREE.Mesh(geo,redCloth);
  skirt.position.y=0.375; skirt.castShadow=true; skirt.receiveShadow=true; g.add(skirt);
  /* 玻璃转盘 Ø110 + 铝转盘底座 */
  cyl(g,0.20,0.018,M.alu,0,H+0.009,0,0,0,0,32);
  cyl(g,0.13,0.022,M.galvDark,0,H+0.026,0,0,0,0,28);
  var lazy=cyl(g,0.55,0.012,glassMat,0,H+0.043,0,0,0,0,56);
  lazy.castShadow=false;
  put(g,new THREE.TorusGeometry(0.55,0.006,8,56),M.chrome,0,H+0.043,0,Math.PI/2,0,0);
  for(var k=0;k<10;k++){                                         /* 10 人位餐具 */
    var a2=k/10*Math.PI*2+0.31;
    var s=placeSetting();
    s.position.set(Math.sin(a2)*0.77,H,Math.cos(a2)*0.77);
    s.rotation.y=a2;
    g.add(s);
  }
  for(var c=0;c<10;c++){                                         /* 配套 10 把红椅套宴会椅 */
    var a3=c/10*Math.PI*2+0.31;                                  /* 与餐位一一对齐 */
    var ch=vipChairGroup(scheme);
    ch.position.set(Math.sin(a3)*1.19,0,Math.cos(a3)*1.19);     /* 椅前沿离桌边约 6cm */
    ch.rotation.y=a3+Math.PI;                                    /* 朝向桌面 */
    g.add(ch);
  }
  dim(g,V(-R,1.06,0),V(R,1.06,0),"圆桌 Ø180 cm",0.13,V(0,0.11,0));
  dim(g,V(-1.48,0.02,1.92),V(1.48,0.02,1.92),"组合占地约 Ø3 m",0.14,V(0,0.12,0));
  return {group:g,target:V(0,0.50,0),dist:5.6,
    name:"圆桌组合 · Ø180cm + 10椅", dims:"圆桌 Ø180 cm · 10 把椅 · 占地约 Ø3 m",
    sub:"1 米 8 大圆桌红色绒布垂到近地面，玻璃转盘加 10 人位餐具（骨碟、饭碗带勺、茶水杯、高脚杯、筷子），围 10 把同款椅套宴会椅带椅背蝴蝶结（配色在下面切），均匀一圈朝向桌面。宴会、年会摆桌按这一组数张数、算占地。",
    specs:[["圆桌","Ø180 cm · 高 75 cm（高推算待确认）"],["桌布","红色绒布 · 垂到近地面"],["转盘","玻璃 Ø110 cm（推算待确认）"],["餐位","10 人位 · 碗碟杯筷齐"],["配套椅","10 把"+(scheme==="white"?"白椅套红蝴蝶结":"红椅套白蝴蝶结")+" · 座高45 靠背约90 cm"],["组合占地","约 Ø3.0 m"]],
    note:"<b>待确认：</b>桌高和转盘大小是推算的；桌与桌之间一般再留 1.2 米以上通道，摆宴会厅时按占地 Ø3 米加通道排。"};
}

/* 宴会椅套（正常规格：座高 45、靠背总高约 90），贵宾椅单件与圆桌组合共用。
   两种配色（定版）：红椅套+白蝴蝶结（默认）/ 白椅套+红蝴蝶结，
   蝴蝶结系在椅背后面：腰带绕靠背一圈，背后双环、结心、两条垂带。 */
function vipChairGroup(scheme){
  var white=scheme==="white";
  var cloth=white?whiteCloth:redCloth, clothTop=white?whiteClothTop:redClothTop;
  var bow=white?bowRed:bowWhite;
  var g=new THREE.Group();
  var seatH=0.45, W=0.46, D=0.46;
  skirtAround(g,W,D,seatH+0.01,0.02,cloth);                     /* 椅套下摆垂布 */
  rbox(g,W+0.02,0.075,D+0.02,0.03,clothTop,0,seatH+0.02,0);     /* 座面 */
  var back=rbox(g,0.44,0.48,0.105,0.045,clothTop,0,0.675,-0.185);
  back.rotation.x=-0.07;                                         /* 靠背微后倾，顶约 90cm */
  var drape=pleatPanel(0.44,0.44,cloth,7,0.022);                /* 靠背后垂布 */
  drape.position.set(0,0.66,-0.252); drape.rotation.y=Math.PI; drape.rotation.x=0.07; g.add(drape);
  /* 腰带：绕靠背一圈的缎带 */
  var sash=rbox(g,0.462,0.115,0.175,0.022,bow,0,0.705,-0.202);
  sash.rotation.x=-0.07;
  /* 蝴蝶结（椅背后面） */
  var bk=new THREE.Group(); bk.position.set(0,0.712,-0.298); bk.rotation.x=-0.07; g.add(bk);
  [-1,1].forEach(function(sd){
    var loop=put(bk,new THREE.TorusGeometry(0.056,0.0235,10,24),bow,sd*0.088,0.012,-0.008);
    loop.scale.set(1.45,0.78,0.62); loop.rotation.z=sd*0.30; loop.rotation.y=-sd*0.22;
    var tailShape=new THREE.Shape();                             /* 垂带带燕尾 */
    tailShape.moveTo(-0.034,0); tailShape.lineTo(0.034,0); tailShape.lineTo(0.034,-0.205);
    tailShape.lineTo(0,-0.168); tailShape.lineTo(-0.034,-0.205); tailShape.closePath();
    var tail=new THREE.Mesh(new THREE.ShapeGeometry(tailShape,4),bow);
    tail.position.set(sd*0.052,-0.028,-0.016);
    tail.rotation.z=sd*0.20; tail.rotation.x=0.10;
    tail.castShadow=true; bk.add(tail);
  });
  rbox(bk,0.058,0.072,0.045,0.016,bow,0,0.004,-0.012);          /* 结心 */
  return g;
}
function buildVipChair(scheme){
  var white=scheme==="white";
  var g=vipChairGroup(scheme);
  var seatH=0.45, W=0.46;
  dim(g,V(-W/2,0.02,0.46),V(W/2,0.02,0.46),"宽 46",0.08,V(0,0.07,0));
  dim(g,V(0.42,0,0.05),V(0.42,seatH,0.05),"座高 45",0.08,V(0.07,0,0),V(0.04,0,0));
  dim(g,V(-0.42,0,-0.15),V(-0.42,0.90,-0.15),"靠背高约90",0.08,V(0.07,0,0),V(-0.04,0,0));
  return {group:g,target:V(0,0.52,0),dist:2.1,
    name:"贵宾椅 · "+(white?"白椅套+红蝴蝶结":"红椅套+白蝴蝶结"),
    dims:"座高 45 cm · 靠背高约 90 cm",
    sub:"宴会椅整套"+(white?"白色":"红色")+"椅套：高靠背套住、下摆竖褶垂布到地面，椅背腰带系"+(white?"红色":"白色")+"蝴蝶结（点「背面」看结）。主席台、圆桌围椅、观众席都用它，两种配色在下面切。",
    specs:[["座高","45 cm"],["座宽","46 cm（推算待确认）"],["靠背高","约 90 cm"],
      ["椅套",(white?"白色":"红色")+" · 垂布下摆"],["蝴蝶结",(white?"红色":"白色")+"缎带 · 系椅背后面"],["内芯","钢架宴会椅"]],
    note:"<b>配色定版：</b>红椅套+白蝴蝶结（默认）、白椅套+红蝴蝶结两种，圆桌配套 10 椅跟随同一配色。座宽按常见宴会椅推算待确认。"};
}

/* 塑料凳（作者 2026-12-18 发图定款）：一体注塑高脚凳，方形圆角
   光面凳面、中间小圆孔，四条腿外张，四面拱形大镂空、下部横撑
   带拱形缺口，脚底外扩喇叭脚。红色 / 蓝色两色可切。
   约 30×30×47cm（按图比例推算，待确认）。
   做法：四面壳体各是一块带拱形孔的挤出板（向外倾斜），四角宽
   圆腿柱收口，凳面是带真圆孔的圆角方板挤出，不用贴图凑形。
   脚部防穿模（2026-12-18 作者指出后改）：腿柱与喇叭脚是同一根
   连续放样曲面（水平截面圆环从脚底放到凳面下），不再是圆柱外
   套开口喇叭壳；侧板外脸比腿柱外皮退 5.5mm、板边整条埋进腿柱
   体内，横撑下沿在喇叭脚上方拱形收口进腿，板/腿/脚交接处没有
   互相穿插露出的面。 */
function buildPlasticStool(colorKey){
  var blue=colorKey==="blue";
  var mat=new THREE.MeshPhysicalMaterial({color:blue?0x1653b8:0xc90810,
    roughness:0.26,metalness:0,clearcoat:0.7,clearcoatRoughness:0.22});
  var g=new THREE.Group(), H=0.47;

  /* ---- 凳面：方形大圆角、光面、中间小圆孔（真孔），厚边下翻 ---- */
  var hs=0.149, cr=0.046;                       /* 半边（加倒角后约 31cm）/ 圆角半径 */
  var seat=new THREE.Shape();
  seat.moveTo(-hs+cr,-hs);
  seat.lineTo(hs-cr,-hs);  seat.quadraticCurveTo(hs,-hs,hs,-hs+cr);
  seat.lineTo(hs,hs-cr);   seat.quadraticCurveTo(hs,hs,hs-cr,hs);
  seat.lineTo(-hs+cr,hs);  seat.quadraticCurveTo(-hs,hs,-hs,hs-cr);
  seat.lineTo(-hs,-hs+cr); seat.quadraticCurveTo(-hs,-hs,-hs+cr,-hs);
  var hole=new THREE.Path(); hole.absarc(0,0,0.0105,0,Math.PI*2,true);
  seat.holes.push(hole);
  var seatGeo=new THREE.ExtrudeGeometry(seat,{depth:0.022,bevelEnabled:true,
    bevelThickness:0.006,bevelSize:0.006,bevelSegments:3,curveSegments:28});
  var seatMesh=new THREE.Mesh(seatGeo,mat);
  seatMesh.rotation.x=-Math.PI/2;               /* 挤出方向转成向上 */
  seatMesh.position.y=H-0.028;                  /* 顶面正好 H，厚边约 3.4cm */
  seatMesh.castShadow=true; seatMesh.receiveShadow=true; g.add(seatMesh);
  var rim=put(g,new THREE.TorusGeometry(0.0115,0.0026,10,28),mat,0,H-0.0025,0,Math.PI/2);
  rim.castShadow=false;                         /* 孔口一圈小圆唇 */

  /* ---- 腿柱基准（侧板与腿共用同一套数，交接才对得上） ----
     腿心随高度内收：c(y)=0.152-0.081y；腿半径脚腕约 37.7mm、
     顶约 33.8mm。侧板外脸 = 腿外皮退 5.5mm，所以板脸干净地
     扎进腿柱（不是几乎相切地擦过去露碎面），板边取腿心外
     4.5mm，整条板边（含倒角）都埋在腿体内，任何机位不露边。 */
  var topY=0.438;
  function legC(y){ return 0.152-0.081*y; }

  /* ---- 四面壳体：拱形大镂空 + 下部横撑（下沿拱形收进腿） ---- */
  var tilt=0.0913;                              /* 整面外倾，与腿外皮斜率一致 */
  var topZ=0.1391;                              /* 板心：外脸在顶约 0.1448 = 腿外皮-5.5mm */
  var arch=new THREE.Path();                    /* 拱形镂空：边随腿内收 + 大圆角拱顶 */
  arch.moveTo(-0.098,0.174);
  arch.lineTo(-0.090,0.305);
  arch.bezierCurveTo(-0.089,0.368,-0.058,0.394,0,0.394);
  arch.bezierCurveTo(0.058,0.394,0.089,0.368,0.090,0.305);
  arch.lineTo(0.098,0.174);
  arch.quadraticCurveTo(0,0.167,-0.098,0.174);
  /* 横撑下沿：中间拱到 11.2cm、两端降到 7cm 扎进腿柱，
     停在喇叭脚外扩段（5cm 以下）上方，板不碰脚 */
  var braceEnd=legC(0.070)+0.0045, bracePts=[];
  for(var bi=0;bi<=24;bi++){
    var bx=braceEnd-(2*braceEnd)*bi/24;
    bracePts.push([bx,0.112-0.042*Math.pow(Math.abs(bx)/braceEnd,4)]);
  }
  var panel=new THREE.Shape();
  panel.moveTo(-(legC(topY)+0.0045),topY);
  panel.lineTo(legC(topY)+0.0045,topY);
  panel.lineTo(braceEnd,0.070);                 /* 直侧边，整条埋进腿柱 */
  bracePts.slice(1).forEach(function(p){ panel.lineTo(p[0],p[1]); });
  panel.closePath();
  panel.holes.push(arch);
  var panelGeo=new THREE.ExtrudeGeometry(panel,{depth:0.007,bevelEnabled:true,
    bevelThickness:0.0022,bevelSize:0.0018,bevelSegments:2,curveSegments:24});
  panelGeo.translate(0,-topY,-0.0035);
  /* 镂空和横撑下沿的注塑圆唇（沿轮廓走一圈细管，下唇两端埋进腿） */
  function lipTube(pts,closed){
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),
      110,0.0038,10,closed);
  }
  var archLip=lipTube(arch.getPoints(72).map(function(p){
    return V(p.x,p.y-topY,0.0052); }),true);
  var braceLip=lipTube(bracePts.map(function(p){
    return V(p[0],p[1]-topY,0.0052); }),false);
  for(var i=0;i<4;i++){
    var side=new THREE.Group(); side.rotation.y=i*Math.PI/2; g.add(side);
    var shell=new THREE.Group();
    shell.position.set(0,topY,topZ); shell.rotation.x=-tilt; side.add(shell);
    [panelGeo,archLip,braceLip].forEach(function(geo){
      var m=new THREE.Mesh(geo,mat);
      m.castShadow=true; m.receiveShadow=true; shell.add(m);
    });
  }

  /* ---- 四角腿柱+喇叭脚：同一根连续放样曲面 ----
     水平圆环按 [高,半径] 轮廓从脚底叠到凳面下，圆心随外张
     移动：脚底平贴地、喇叭口是轮廓本身的外扩，没有套壳、
     没有开口边、没有圆柱与脚壳的穿插面。 */
  var legProfile=[[0.000,0.0428],[0.0035,0.0456],[0.008,0.0458],
    [0.014,0.0438],[0.022,0.0410],[0.034,0.0392],[0.050,0.0382],
    [0.070,0.0377],[0.130,0.0370],[0.220,0.0360],[0.320,0.0349],
    [0.400,0.0341],[0.438,0.0338]];
  function legGeo(sx,sz){
    var seg=30, pos=[], idx=[];
    legProfile.forEach(function(p){
      var c=legC(p[0]);
      for(var j=0;j<seg;j++){
        var a=j/seg*Math.PI*2;
        pos.push(sx*c+p[1]*Math.cos(a),p[0],sz*c+p[1]*Math.sin(a));
      }
    });
    for(var r=0;r<legProfile.length-1;r++) for(var j=0;j<seg;j++){
      var a=r*seg+j, b=r*seg+(j+1)%seg, d=a+seg, e=b+seg;
      idx.push(a,d,b, b,d,e);
    }
    /* 脚底与顶口封盖（独立顶点，盖边不糊） */
    [0,legProfile.length-1].forEach(function(r,ci){
      var p=legProfile[r], c=legC(p[0]), base=pos.length/3;
      pos.push(sx*c,p[0],sz*c);
      for(var j=0;j<seg;j++){
        var a=j/seg*Math.PI*2;
        pos.push(sx*c+p[1]*Math.cos(a),p[0],sz*c+p[1]*Math.sin(a));
      }
      for(var j=0;j<seg;j++){
        if(ci===0) idx.push(base,base+1+j,base+1+(j+1)%seg);
        else idx.push(base,base+1+(j+1)%seg,base+1+j);
      }
    });
    var geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx); geo.computeVertexNormals();
    return geo;
  }
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    put(g,legGeo(sx,sz),mat,0,0,0);
  });});

  dim(g,V(-0.155,0.02,0.42),V(0.155,0.02,0.42),"凳面约 30",0.075,V(0,0.065,0));
  dim(g,V(0.38,0,0.05),V(0.38,H,0.05),"高约 47",0.075,V(0.07,0,0),V(0.04,0,0));
  return {group:g,target:V(0,0.25,0),dist:1.32,
    name:"塑料凳 · "+(blue?"蓝色":"红色"), dims:"凳面约 30 × 30 cm · 高约 47 cm · 无靠背",
    sub:"一体注塑高脚塑料凳：方形圆角光面凳面、中间一个小圆孔，四条腿外张、四面拱形大镂空，下部横撑、脚底外扩喇叭脚，可叠放。流水席、观众席、临时加座最常用，红色蓝色两色在下面切。",
    specs:[["凳面","约 30×30 cm 方形圆角 · 中间小孔"],["高度","约 47 cm（推算待确认）"],
      ["颜色",(blue?"蓝色":"红色")+" · 红蓝可切"],["造型","无靠背 · 四面拱形镂空"],
      ["下部","横撑 + 拱形缺口 · 喇叭脚"],["材质","光面塑料一体注塑 · 可叠放"]],
    note:"<b>按图定款：</b>照作者 2026-12-18 发的红色高脚凳照片改的造型；凳面和高度按常见高脚凳推算，本地实际尺寸不同告诉我再调。"};
}

function buildSofa(){
  var g=new THREE.Group();
  /* 单人会议沙发（用户定款）：奶白色皮面、方正扶手、高靠背，
     座垫靠垫分块。约宽90×深85×高85cm（推算待确认）。 */
  var W=0.90, D=0.85, H=0.85;
  var footMat=new THREE.MeshStandardMaterial({color:0x3d2c20,roughness:0.55,metalness:0});
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){      /* 深色木脚 */
    box(g,0.055,0.075,0.055,footMat,sx*(W/2-0.085),0.038,sz*(D/2-0.085));
  });});
  rbox(g,W-0.04,0.26,D-0.05,0.035,creamLeather,0,0.20,0);        /* 底座 */
  [-1,1].forEach(function(s){                                    /* 方正扶手 */
    rbox(g,0.175,0.58,D,0.038,creamLeather,s*(W/2-0.0875),0.365,0);
    rbox(g,0.185,0.045,D-0.04,0.020,creamCushion,s*(W/2-0.0875),0.665,0); /* 扶手面 */
    rbox(g,0.135,0.40,0.018,0.008,creamCushion,s*(W/2-0.0875),0.36,D/2+0.004); /* 扶手前片 */
  });
  rbox(g,W,0.60,0.19,0.045,creamLeather,0,0.55,-D/2+0.095);      /* 高靠背架，顶 85 */
  rbox(g,0.55,0.15,0.54,0.055,creamCushion,0,0.395,0.09);        /* 座垫（独立分块） */
  var bc=rbox(g,0.55,0.44,0.155,0.065,creamCushion,0,0.655,-0.215);
  bc.rotation.x=-0.10;                                            /* 靠垫（独立分块）微倾 */
  var seam=new THREE.MeshStandardMaterial({color:0xc9b797,roughness:0.7,metalness:0});
  tube(g,V(-0.265,0.468,0.355),V(0.265,0.468,0.355),0.006,seam,8); /* 座垫前滚边 */
  dim(g,V(-W/2,0.02,0.72),V(W/2,0.02,0.72),"宽 90 cm",0.10,V(0,0.09,0));
  dim(g,V(W/2+0.28,0,-0.1),V(W/2+0.28,H,-0.1),"高 85",0.10,V(0.09,0,0),V(0.05,0,0));
  dim(g,V(-W/2-0.26,0.02,-D/2),V(-W/2-0.26,0.02,D/2),"深 85",0.10,V(0,0.09,0));
  return {group:g,target:V(0,0.45,0),dist:2.7,
    name:"单人会议沙发 · 奶白色", dims:"约 90 × 85 × 85 cm · 单人位",
    sub:"单人会议沙发：奶白色皮面、方正扶手、高靠背，座垫靠垫分块、深色木脚。主席台、访谈区、签约仪式一人一位排开。",
    specs:[["款式","单人会议沙发"],["尺寸","约 90×85×85 cm（推算待确认）"],["座高","约 46 cm（推算待确认）"],["颜色","奶白色"],["面料","皮面"],["结构","方扶手 · 高靠背 · 垫子分块"]],
    note:"<b>待确认：</b>宽 90、深 85、高 85 是按常见会议沙发推算的；本地实际尺寸或扶手款式不同，告诉我再对款。"};
}

var woodTex=makeTex(512,512,function(g,w,h){
  g.fillStyle="#7a4a28"; g.fillRect(0,0,w,h);
  for(var i=0;i<90;i++){
    var x=Math.random()*w;
    g.strokeStyle=Math.random()<0.5?"rgba(60,32,14,0.45)":"rgba(150,100,58,0.4)";
    g.lineWidth=1+Math.random()*3;
    g.beginPath(); g.moveTo(x,0);
    g.bezierCurveTo(x+14,h*0.3,x-14,h*0.65,x+6,h); g.stroke();
  }
  noiseOver(g,w,h,900,["#8a5a33","#5f3a1e"],0.25,2.4);
});
woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;
function buildLectern(finish){
  var g=new THREE.Group();
  var white=finish==="white";
  var body=white?new THREE.MeshStandardMaterial({color:0xf0f0ec,roughness:0.38,metalness:0})
                :new THREE.MeshStandardMaterial({map:woodTex,roughness:0.55,metalness:0});
  var trim=white?new THREE.MeshStandardMaterial({color:0xd9d9d2,roughness:0.45,metalness:0})
                :new THREE.MeshStandardMaterial({color:0x5a3719,roughness:0.55,metalness:0});
  box(g,0.64,0.05,0.48,trim,0,0.025,0);                          /* 底座 */
  box(g,0.56,0.04,0.42,body,0,0.07,0);
  var shape=new THREE.Shape();                                    /* 柱身上宽下窄 */
  shape.moveTo(-0.22,0); shape.lineTo(0.22,0);
  shape.lineTo(0.27,0.94); shape.lineTo(-0.27,0.94); shape.closePath();
  var col=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:0.34,bevelEnabled:true,
    bevelThickness:0.008,bevelSize:0.008,bevelSegments:2}),body);
  col.position.set(0,0.09,-0.17); col.castShadow=true; col.receiveShadow=true; g.add(col);
  /* 正面凹框线条（无字无 LOGO，后期贴画面就贴这里） */
  var fz=0.182;
  box(g,0.36,0.66,0.012,trim,0,0.56,fz);
  box(g,0.32,0.62,0.014,body,0,0.56,fz+0.002);
  var desk=new THREE.Group(); desk.position.set(0,1.075,0.01); desk.rotation.x=-0.20; g.add(desk);
  rbox(desk,0.68,0.035,0.50,0.012,body,0,0,0);                   /* 斜面台面 */
  box(desk,0.60,0.028,0.018,trim,0,0.028,-0.205);                /* 稿件挡边 */
  [-1,1].forEach(function(s){ box(desk,0.018,0.05,0.46,trim,s*0.325,0.018,0); });
  /* 鹅颈话筒 */
  cyl(g,0.035,0.018,M.plastic,0.20,1.115,0.14,0,0,0,16);
  cable(g,[V(0.20,1.12,0.14),V(0.20,1.34,0.13),V(0.17,1.47,0.02),V(0.10,1.52,-0.10)],0.006,M.plastic);
  var mic=cyl(g,0.016,0.11,M.plastic,0.075,1.535,-0.145,0,0,0,14);
  mic.rotation.set(1.05,0,0.5);
  put(g,new THREE.SphereGeometry(0.021,14,10),M.rubber,0.048,1.555,-0.185);
  dim(g,V(0.52,0,0.1),V(0.52,1.12,0.1),"高约110",0.09,V(0.08,0,0),V(0.05,0,0));
  dim(g,V(-0.34,0.02,0.48),V(0.34,0.02,0.48),"台面宽 68",0.09,V(0,0.08,0));
  return {group:g,target:V(0,0.68,0),dist:2.7,
    name:"演讲台 · "+(white?"白色":"木质"), dims:"高约 110 cm · 台面 68 × 50 cm",
    sub:(white?"白色":"木质")+"演讲台：斜面台面带稿件挡边、柱身上宽下窄、正面凹框留空，带鹅颈话筒。无字无 LOGO，会标画面后期再贴正面。可切木质/白色。",
    specs:[["高度","约 110 cm（推算待确认）"],["台面","68×50 cm 斜面带挡边（推算）"],["款式",white?"白色":"木质"],["话筒","鹅颈会议话筒"],["正面","留空 · 后期贴画面"]],
    note:"<b>待确认：</b>高 110、台面 68×50 是推算的；你们常用木质还是白色亚克力款、带不带话筒，定下来我改默认。"};
}

function buildTent33(){
  var g=new THREE.Group();
  var leg=1.45, eave=2.10, edge=1.56;
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){      /* 四腿：方管+伸缩内管+脚板 */
    var x=sx*leg, z=sz*leg;
    box(g,0.038,1.45,0.038,whitePaint,x,eave-0.725,z);
    box(g,0.030,0.75,0.030,M.galv,x,0.375,z);
    box(g,0.052,0.07,0.052,M.plastic,x,0.72,z);                  /* 调高锁扣 */
    box(g,0.11,0.012,0.11,M.galvDark,x,0.006,z);
    box(g,0.06,0.10,0.06,M.plastic,x,eave-0.05,z);               /* 顶角连接件 */
  });});
  /* 四面剪刀撑（折叠帐篷标志结构） */
  for(var s=0;s<4;s++){
    var side=new THREE.Group(); side.rotation.y=s*Math.PI/2; g.add(side);
    [-leg/2,leg/2].forEach(function(cx){
      tube(side,V(cx-leg/2,1.42,leg),V(cx+leg/2,eave-0.06,leg),0.011,whitePaint,8);
      tube(side,V(cx-leg/2,eave-0.06,leg),V(cx+leg/2,1.42,leg),0.011,whitePaint,8);
      cyl(side,0.02,0.03,M.plastic,cx,1.73,leg,Math.PI/2,0,0,10);
    });
    tube(side,V(-leg,eave-0.02,leg),V(0,2.62,0),0.010,whitePaint,8);  /* 顶撑杆 */
    tube(side,V(leg,eave-0.02,leg),V(0,2.62,0),0.010,whitePaint,8);
  }
  tube(g,V(0,2.30,0),V(0,3.0,0),0.014,whitePaint,10);            /* 中心顶杆 */
  /* 红色四坡顶布 + 小顶帽 + 四边檐布 */
  var roof=put(g,new THREE.ConeGeometry(edge*Math.SQRT2,0.82,4,1,true),canopyFlat,0,eave+0.41,0);
  roof.rotation.y=Math.PI/4;
  var cap=put(g,new THREE.ConeGeometry(0.42,0.24,4,1,true),canopyFlat,0,2.98,0);
  cap.rotation.y=Math.PI/4;
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){      /* 坡面缝线 */
    tube(g,V(sx*edge,eave+0.01,sz*edge),V(sx*0.10,2.90,sz*0.10),0.012,
      new THREE.MeshStandardMaterial({color:0x8c1218,roughness:0.65,metalness:0}),6);
  });});
  for(var s2=0;s2<4;s2++){
    var v=pleatPanel(edge*2,0.26,canopyRed,26,0.028);
    var a=s2*Math.PI/2;
    v.position.set(Math.sin(a)*edge,eave-0.12,Math.cos(a)*edge);
    v.rotation.y=a; g.add(v);
  }
  dim(g,V(-1.5,0.02,2.15),V(1.5,0.02,2.15),"3.0 m",0.17,V(0,0.14,0));
  dim(g,V(2.15,0.02,-1.5),V(2.15,0.02,1.5),"3.0 m",0.17,V(0,0.14,0));
  dim(g,V(-2.1,0,-1.2),V(-2.1,eave,-1.2),"檐高 2.1",0.17,V(0.14,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,1.45,0),dist:7.6,
    name:"折叠帐篷 3×3 · 红色", dims:"3.0 × 3.0 m · 檐高 2.1 m",
    sub:"3×3 米折叠帐篷：红色四坡顶布带小顶帽和四边檐布，白架四腿可调高、四面剪刀撑。签到、售卖、遮阳一撑就开。",
    specs:[["占地","3.0×3.0 m"],["檐高","2.1 m（推算待确认）"],["顶高","约 3.1 m（推算待确认）"],["顶布","红色牛津布 · 带檐布"],["架子","白架折叠 · 腿可调高"]],
    note:"<b>待确认：</b>檐高顶高按常见 3×3 推算；要带围布（单面/三面）或换蓝白顶，摆场景时说。"};
}

function buildMarquee(){
  var g=new THREE.Group();
  var span=6, bay=3, eave=2.60, ridge=3.70, hx=span/2, hz=bay/2;
  /* 铝合金框架：两榀门架 + 檐梁脊梁檩条 */
  [-hz,hz].forEach(function(z){
    [-1,1].forEach(function(s){
      box(g,0.10,eave,0.13,M.alu,s*(hx-0.06),eave/2,z);          /* 立柱铝型材 */
      box(g,0.34,0.025,0.34,M.galvDark,s*(hx-0.06),0.013,z);     /* 底板 */
      squareBar(g,V(s*(hx-0.06),eave,z),V(0,ridge-0.05,z),0.095,M.alu);  /* 斜梁 */
      box(g,0.20,0.20,0.16,M.galvDark,s*(hx-0.06),eave,z);       /* 檐口连接件 */
    });
    box(g,0.22,0.18,0.16,M.galvDark,0,ridge-0.05,z);             /* 脊顶连接件 */
  });
  [-1,1].forEach(function(s){
    box(g,0.08,0.10,bay,M.alu,s*(hx-0.06),eave,0);               /* 檐梁 */
    [0.36,0.68].forEach(function(t){                              /* 屋面檩条 */
      box(g,0.055,0.065,bay,M.alu,s*(hx-0.06)*(1-t),eave+(ridge-0.05-eave)*t,0);
    });
    tube(g,V(s*(hx-0.06),0.25,-hz),V(s*(hx-0.06),eave-0.2,hz),0.008,M.steel,6);  /* 侧面钢索交叉 */
    tube(g,V(s*(hx-0.06),0.25,hz),V(s*(hx-0.06),eave-0.2,-hz),0.008,M.steel,6);
  });
  box(g,0.08,0.10,bay,M.alu,0,ridge-0.05,0);                      /* 脊梁 */
  /* 白色人字顶篷布 */
  var ex=hx+0.18, ey=eave-0.02, slope=Math.hypot(ex,ridge-ey+0.04);
  [-1,1].forEach(function(s){
    var r=box(g,slope,0.025,bay+0.34,tarpWhite,s*ex/2,(ey+ridge+0.04)/2,0);
    r.rotation.z=-s*Math.atan2(ridge+0.04-ey,ex);
  });
  /* 前后山墙三角布 + 后围布（正面敞开看结构） */
  var tri=new THREE.Shape();
  tri.moveTo(-hx,eave); tri.lineTo(hx,eave); tri.lineTo(0,ridge); tri.closePath();
  [-hz-0.02,hz+0.02].forEach(function(z){
    var m=new THREE.Mesh(new THREE.ShapeGeometry(tri),tarpWhite);
    m.position.z=z; m.castShadow=true; m.receiveShadow=true; g.add(m);
  });
  put(g,new THREE.PlaneGeometry(span,eave),tarpWhite,0,eave/2,-hz-0.02);
  /* 两侧围布 + 透明窗 */
  var winMat=new THREE.MeshStandardMaterial({color:0xb9cdd4,roughness:0.18,metalness:0,
    transparent:true,opacity:0.72,side:THREE.DoubleSide});
  [-1,1].forEach(function(s){
    var w=put(g,new THREE.PlaneGeometry(bay,eave),tarpWhite,s*(hx+0.02),eave/2,0);
    w.rotation.y=s*Math.PI/2;
    var win=put(g,new THREE.PlaneGeometry(1.9,1.05),winMat,s*(hx+0.045),1.48,0);
    win.rotation.y=s*Math.PI/2; win.castShadow=false;
    [-0.95,-0.32,0.32,0.95].forEach(function(z){
      box(g,0.02,1.09,0.045,tarpWhite,s*(hx+0.05),1.48,z);
    });
    [0.955,1.48,2.005].forEach(function(y){
      box(g,0.02,0.045,1.95,tarpWhite,s*(hx+0.05),y,0);
    });
  });
  dim(g,V(-hx,0.02,hz+1.0),V(hx,0.02,hz+1.0),"跨度 6.0 m",0.24,V(0,0.18,0));
  dim(g,V(hx+1.0,0.02,-hz),V(hx+1.0,0.02,hz),"一跨 3.0 m",0.24,V(0,0.18,0));
  dim(g,V(-hx-0.9,0,hz),V(-hx-0.9,eave,hz),"檐高 2.6",0.24,V(0.18,0,0),V(-0.1,0,0));
  return {group:g,target:V(0,1.75,0),dist:13.5,
    name:"篷房 · 白色人字顶（一跨）", dims:"跨度 6.0 m · 一跨 3.0 m · 檐高 2.6 m",
    sub:"铝合金框架人字顶篷房示意一跨：白色篷布顶、山墙三角布、两侧围布带透明窗，正面敞开能看清门架和檩条。实际多长就接几跨。",
    specs:[["跨度","6.0 m（推算待确认）"],["每跨","3.0 m（推算待确认）"],["檐高 / 脊高","2.6 / 3.7 m（推算待确认）"],["框架","铝合金型材 + 钢连接件"],["篷布","白色 PVC · 围布带窗"]],
    note:"<b>待确认：</b>跨度先按常见 6 米建的，你们本地是 5/6/8/10 米哪种、檐高多少、围布带不带窗，告诉我改成你们的规格。"};
}

function barrierUnit(){
  var g=new THREE.Group();
  /* 按用户参考图：银白圆管、顶部两角整管圆弧弯折、均匀竖杆、
     低位下横杆、两端前后弧形弯脚。单片约 2.0×1.1m（推算）。 */
  var W=2.0, H=1.10, R=0.17, tubeR=0.019;
  var postX=W/2-tubeR, topY=H-tubeR, cornerY=topY-R, lowerY=0.20;
  var silver=new THREE.MeshStandardMaterial({color:0xc3ccd2,metalness:0.74,roughness:0.28});
  var silverDark=new THREE.MeshStandardMaterial({color:0xaeb7bd,metalness:0.78,roughness:0.34});

  [-1,1].forEach(function(s){
    tube(g,V(s*postX,0.135,0),V(s*postX,cornerY,0),tubeR,silver,16); /* 边柱 */
    var arc=put(g,new THREE.TorusGeometry(R,tubeR,14,28,Math.PI/2),silver,
      s*(postX-R),cornerY,0);                                          /* 圆弧上角 */
    if(s<0) arc.rotation.z=Math.PI/2;
    cyl(g,0.027,0.075,silverDark,s*postX,0.155,0,0,0,0,14);           /* 底脚插座 */

    /* 前后弧形弯脚：圆管从前趾弯起、过柱脚、再弯到后趾 */
    var footPts=[
      V(s*postX,0.018,-0.345),V(s*postX,0.020,-0.305),V(s*postX,0.045,-0.245),
      V(s*postX,0.092,-0.165),V(s*postX,0.130,-0.080),V(s*postX,0.143,0),
      V(s*postX,0.130,0.080),V(s*postX,0.092,0.165),V(s*postX,0.045,0.245),
      V(s*postX,0.020,0.305),V(s*postX,0.018,0.345)
    ];
    var foot=new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(footPts),56,0.016,12),silver);
    foot.castShadow=true; foot.receiveShadow=true; g.add(foot);
    [-1,1].forEach(function(z){                                        /* 脚趾端帽 */
      put(g,new THREE.SphereGeometry(0.017,12,8),silverDark,s*postX,0.018,z*0.345);
    });
  });

  tube(g,V(-(postX-R),topY,0),V(postX-R,topY,0),tubeR,silver,16);      /* 上横杆 */
  tube(g,V(-postX,lowerY,0),V(postX,lowerY,0),0.016,silver,14);        /* 下横杆 */
  for(var i=1;i<=13;i++){                                               /* 13 根均匀竖杆 */
    var x=-postX+(postX*2)*i/14, yTop=topY;
    if(Math.abs(x)>postX-R){                                            /* 外侧竖杆接到圆弧上 */
      var dx=Math.abs(x)-(postX-R);
      yTop=cornerY+Math.sqrt(Math.max(0,R*R-dx*dx));
    }
    tube(g,V(x,lowerY,0),V(x,yTop,0),0.0095,silver,10);
  }

  [0.79,0.30].forEach(function(y){
    /* 右侧连接挂钩：横向伸出后向下弯；左侧对应扣环 */
    tube(g,V(postX,y,0),V(postX+0.082,y+0.012,0),0.0075,silverDark,8);
    tube(g,V(postX+0.082,y+0.012,0),V(postX+0.082,y-0.062,0),0.0075,silverDark,8);
    put(g,new THREE.SphereGeometry(0.009,10,8),silverDark,postX+0.082,y-0.062,0);
    tube(g,V(-postX,y-0.018,0),V(-postX-0.026,y-0.018,0),0.007,silverDark,8);
    put(g,new THREE.TorusGeometry(0.027,0.007,8,18),silverDark,-postX-0.040,y-0.018,0);
  });
  return g;
}
function buildBarrier(){
  var g=new THREE.Group();
  [-1.035,1.035].forEach(function(x){
    var u=barrierUnit(); u.position.x=x; g.add(u);
  });
  dim(g,V(-2.035,0.02,0.68),V(-0.035,0.02,0.68),"单片 2.0 m",0.14,V(0,0.11,0));
  dim(g,V(2.28,0,0),V(2.28,1.10,0),"高 1.1 m",0.14,V(0.11,0,0),V(0.07,0,0));
  return {group:g,target:V(0,0.55,0),dist:6.7,
    name:"铁马护栏 · 圆弧角银白管", dims:"单片约 2.0 × 1.1 m · 图中 2 片连排",
    sub:"按参考图建的铁马：白色银色金属圆管框架，顶部两个角是整管圆弧过渡，中间 13 根均匀竖杆加下横杆，两端前后弧形弯脚，侧面挂钩扣环连排。舞台前、通道、排队区隔离用。",
    specs:[["单片","约 2.0×1.1 m（推算待确认）"],["上角","圆弧弯管过渡"],["管材","白色 / 银色金属圆管"],["竖杆","13 根均匀排布"],["底脚","两端前后弧形弯脚"],["连接","侧面挂钩 + 扣环"],["图中","2 片连排约 4.1 m"]],
    note:"<b>待确认：</b>造型已按你发的图改圆弧角和弧形弯脚；单片 2 米宽、1.1 米高是推算值，本地实际尺寸告诉我再改参数。"};
}

/* 一米线：不锈钢礼仪柱（配重圆底座、柱身、伸缩带头、球头）
   配伸缩带连排，带子默认红色可切蓝色、无文字。
   柱高约 90cm，尺寸推算待确认。 */
function stanchionPost(){
  var g=new THREE.Group();
  cyl(g,0.158,0.012,M.rubber,0,0.006,0,0,0,0,40);                         /* 底座胶圈 */
  g.add(latheFrom([[0.001,0.008],[0.156,0.008],[0.160,0.014],[0.150,0.022],
    [0.118,0.030],[0.075,0.037],[0.050,0.041],[0.001,0.041]],M.chrome,44)); /* 配重圆底座 */
  cyl(g,0.049,0.034,M.chrome,0,0.056,0,0,0,0,28);                         /* 底座颈圈 */
  put(g,new THREE.TorusGeometry(0.040,0.007,10,28),M.chrome,0,0.075,0,Math.PI/2,0,0);
  cyl(g,0.031,0.665,M.chrome,0,0.405,0,0,0,0,28);                         /* 柱身 */
  cyl(g,0.046,0.014,M.plastic,0,0.703,0,0,0,0,28);                        /* 带头下圈 */
  cyl(g,0.043,0.118,M.chrome,0,0.769,0,0,0,0,28);                         /* 伸缩带头 */
  cyl(g,0.046,0.012,M.plastic,0,0.833,0,0,0,0,28);                        /* 带头上盖 */
  [-1,1].forEach(function(s){                                              /* 出带口 + 三面挂口 */
    box(g,0.010,0.078,0.020,M.cabDark,s*0.042,0.769,0);
    box(g,0.020,0.078,0.010,M.cabDark,0,0.769,s*0.042);
  });
  cyl(g,0.013,0.026,M.chrome,0,0.850,0,0,0,0,16);                         /* 球头颈 */
  put(g,new THREE.SphereGeometry(0.038,28,20),M.chrome,0,0.882,0);        /* 球头，顶约 92 */
  return g;
}
function beltRibbon(parent,x1,x2,y,h,mat){
  var seg=36, pos=[], uv=[], idx=[];
  for(var i=0;i<=seg;i++){
    var t=i/seg, x=x1+(x2-x1)*t;
    var cy=y-0.020*4*t*(1-t);                                              /* 带子微垂 */
    pos.push(x,cy+h/2,0, x,cy-h/2,0);
    uv.push(t*3,1, t*3,0);
    if(i<seg){ var a=i*2; idx.push(a,a+1,a+2, a+1,a+3,a+2); }
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  var m=new THREE.Mesh(geo,mat);
  m.castShadow=true; m.receiveShadow=true; parent.add(m);
  return m;
}
function buildStanchion(colorKey,count,spacing){
  count=count||4; spacing=spacing||1.5;
  var blue=colorKey==="blue";
  var tex=makeTex(512,64,function(c,w,h){                                  /* 织带纹，无文字 */
    c.fillStyle=blue?"#1d4e9e":"#b51d24"; c.fillRect(0,0,w,h);
    noiseOver(c,w,h,1600,blue?["#326fc0","#133568"]:["#d43a3a","#7e1218"],0.35,2);
    c.globalAlpha=0.16; c.fillStyle="#000000";
    for(var y=4;y<h;y+=5) c.fillRect(0,y,w,1);
    c.globalAlpha=1; c.fillStyle=blue?"#133568":"#7e1218";
    c.fillRect(0,0,w,5); c.fillRect(0,h-5,w,5);
  });
  tex.wrapS=THREE.RepeatWrapping;
  var beltMat=new THREE.MeshStandardMaterial({map:tex,roughness:0.88,metalness:0,side:THREE.DoubleSide});
  var g=new THREE.Group();
  var xs=[];
  for(var q=0;q<count;q++) xs.push((q-(count-1)/2)*spacing);
  xs.forEach(function(x){
    var p=stanchionPost(); p.position.x=x; g.add(p);
  });
  for(var i=0;i<xs.length-1;i++){
    beltRibbon(g,xs[i]+0.046,xs[i+1]-0.062,0.769,0.048,beltMat);           /* 伸缩带 */
    rbox(g,0.020,0.074,0.014,0.005,M.plastic,xs[i+1]-0.054,0.769,0);       /* 带端挂扣 */
    box(g,0.008,0.030,0.006,M.steel,xs[i+1]-0.042,0.769,0);
  }
  var span=(count-1)*spacing;
  dim(g,V(xs[0],0.02,0.58),V(xs[xs.length-1],0.02,0.58),count+" 根连排约 "+span.toFixed(1)+" m",0.15,V(0,0.12,0));
  if(count>1) dim(g,V(xs[0],1.04,0),V(xs[1],1.04,0),"柱距约 "+spacing.toFixed(1)+" m",0.13,V(0,0.10,0));
  dim(g,V(xs[xs.length-1]+0.37,0,0),V(xs[xs.length-1]+0.37,0.92,0),"柱高约 90 cm",0.13,V(0.10,0,0),V(0.08,0,0));
  return {group:g,target:V(0,0.50,0),dist:7.0,
    name:"一米线 · 不锈钢礼仪柱+伸缩带", dims:"柱高约 90 cm · "+count+" 根连排约 "+span.toFixed(1)+" m · "+(blue?"蓝带":"红带"),
    sub:"不锈钢礼仪柱配伸缩带：配重圆底座、亮面柱身、顶部带头加球头，带子拉出来挂到下一根，图里 "+count+" 根连成一排。签到排队、红毯两侧、展品围挡、通道分流都用它，带子红蓝在下面切，无文字。",
    specs:[["柱高","约 90 cm（推算待确认）"],["圆底座","约 Ø32 cm 配重（推算待确认）"],
      ["柱身","不锈钢亮面 · 球头"],["伸缩带",(blue?"蓝色":"红色")+" · 红蓝可切 · 无文字"],
      ["带宽","约 5 cm（推算待确认）"],["柱距","约 "+spacing.toFixed(1)+" m 示意（推算待确认）"],
      ["图中",count+" 根连排约 "+span.toFixed(1)+" m"]],
    note:"<b>待确认：</b>柱高、底座大小、带长和常用柱距是按常见一米线推算的；你们本地柱子实际高度、一根带能拉多长，告诉我再改参数。摆场景时几根、拐不拐弯按现场排。"};
}

var meterTex=makeTex(256,256,function(g,w,h){
  g.fillStyle="#ece9e0"; g.fillRect(0,0,w,h);
  g.strokeStyle="#3a3d42"; g.lineWidth=5;
  g.beginPath(); g.arc(w/2,h*0.62,w*0.38,Math.PI*1.08,Math.PI*1.92); g.stroke();
  for(var i=0;i<=10;i++){
    var a=Math.PI*(1.08+0.084*i), r1=w*0.31, r2=w*(i%5===0?0.40:0.36);
    g.lineWidth=i%5===0?6:3;
    g.beginPath();
    g.moveTo(w/2+Math.cos(a)*r1,h*0.62+Math.sin(a)*r1);
    g.lineTo(w/2+Math.cos(a)*r2,h*0.62+Math.sin(a)*r2);
    g.stroke();
  }
  g.strokeStyle="#c22a1c"; g.lineWidth=7;
  g.beginPath(); g.moveTo(w/2,h*0.62);
  g.lineTo(w/2+Math.cos(Math.PI*1.62)*w*0.34,h*0.62+Math.sin(Math.PI*1.62)*w*0.34); g.stroke();
  g.fillStyle="#24262a"; g.beginPath(); g.arc(w/2,h*0.62,13,0,7); g.fill();
});
function buildDistro(){
  var g=new THREE.Group();
  var W=0.72, D=0.36, bodyB=0.15, bodyT=1.10;
  var shell=new THREE.MeshStandardMaterial({color:0x9aa0a6,metalness:0.55,roughness:0.42});
  var shellD=new THREE.MeshStandardMaterial({color:0x7e858d,metalness:0.55,roughness:0.46});
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    box(g,0.05,0.15,0.05,M.blackMetal,sx*(W/2-0.06),0.075,sz*(D/2-0.05));
    box(g,0.10,0.015,0.10,M.blackMetal,sx*(W/2-0.06),0.008,sz*(D/2-0.05));
  });});
  rbox(g,W,bodyT-bodyB,D,0.018,shell,0,(bodyB+bodyT)/2,0);       /* 箱体 */
  var hood=box(g,W+0.07,0.028,D+0.10,shellD,0,bodyT+0.045,0.015); /* 防雨顶盖 */
  hood.rotation.x=0.07;
  [-1,1].forEach(function(s){ cyl(g,0.014,0.05,M.steel,s*0.24,bodyT+0.085,0,0,0,0,10); }); /* 吊环柱 */
  var fz=D/2;
  rbox(g,0.63,0.50,0.022,0.010,shellD,0,0.825,fz+0.006);         /* 上门 */
  [-0.16,0.16].forEach(function(x){                              /* 电压表（无字表盘） */
    rbox(g,0.155,0.155,0.02,0.008,M.plastic,x,0.945,fz+0.018);
    var m=put(g,new THREE.PlaneGeometry(0.13,0.13),
      new THREE.MeshStandardMaterial({map:meterTex,roughness:0.4,metalness:0}),x,0.945,fz+0.029);
    m.castShadow=false;
  });
  [[-0.18,0xff2e1e],[-0.06,0x27d95f],[0.06,0xffb81f],[0.18,0x27d95f]].forEach(function(q){
    cyl(g,0.021,0.014,M.plastic,q[0],0.795,fz+0.018,Math.PI/2,0,0,16);
    var lamp=put(g,new THREE.SphereGeometry(0.016,14,10),
      new THREE.MeshStandardMaterial({color:q[1],emissive:q[1],emissiveIntensity:0.85,roughness:0.3}),
      q[0],0.795,fz+0.026);
    lamp.scale.z=0.6; lamp.castShadow=false;                     /* 指示灯 */
  });
  rbox(g,0.44,0.10,0.014,0.006,M.plastic2,0,0.675,fz+0.016);     /* 空开观察窗 */
  for(var i=0;i<8;i++){
    box(g,0.036,0.072,0.012,M.plastic,-0.185+i*0.053,0.675,fz+0.024);
    box(g,0.014,0.026,0.014,i%3?M.orange:M.steel,-0.185+i*0.053,0.665,fz+0.030);
  }
  box(g,0.025,0.13,0.03,M.blackMetal,0.275,0.825,fz+0.028);      /* 门把手锁 */
  cyl(g,0.013,0.02,M.chrome,0.275,0.825,fz+0.045,Math.PI/2,0,0,12);
  [0.68,0.98].forEach(function(y){ box(g,0.03,0.09,0.025,M.steel,-0.325,y,fz+0.01); }); /* 铰链 */
  rbox(g,0.63,0.34,0.02,0.010,M.plastic2,0,0.345,fz+0.005);      /* 插座面板 */
  function cee(x,y,r,color){
    var mat=new THREE.MeshStandardMaterial({color:color,roughness:0.45,metalness:0});
    cyl(g,r+0.012,0.014,M.plastic,x,y,fz+0.016,Math.PI/2,0,0,22);
    cyl(g,r,0.035,mat,x,y,fz+0.030,Math.PI/2,0,0,22);
    cyl(g,r*0.62,0.038,M.cabDark,x,y,fz+0.032,Math.PI/2,0,0,18);
    box(g,r*1.5,0.016,0.05,mat,x,y+r+0.018,fz+0.028,0.5,0,0);   /* 翻盖 */
  }
  cee(-0.20,0.40,0.052,0xc22a1c); cee(-0.035,0.40,0.052,0xc22a1c);   /* 红 380V */
  cee(0.13,0.40,0.042,0x1d4e9e);  cee(0.255,0.40,0.042,0x1d4e9e);    /* 蓝 220V */
  [-0.20,-0.07,0.06,0.19].forEach(function(x){                        /* 五孔插座 */
    rbox(g,0.085,0.085,0.016,0.008,whitePaint,x,0.235,fz+0.018);
    [[0,0.018],[-0.016,-0.008],[0.016,-0.008]].forEach(function(q){
      box(g,0.006,0.014,0.006,M.cabDark,x+q[0],0.235+q[1],fz+0.028);
    });
  });
  for(var v=0;v<6;v++) box(g,0.012,0.014,0.20,M.cabDark,W/2+0.002,0.88-v*0.035,0); /* 侧散热孔 */
  cable(g,[V(0.30,0.22,-0.10),V(0.55,0.10,-0.22),V(0.82,0.018,-0.10),V(1.12,0.016,0.16)],0.017);
  cable(g,[V(0.24,0.20,-0.14),V(0.48,0.06,-0.34),V(0.80,0.014,-0.42)],0.011);
  dim(g,V(-W/2,0.02,0.52),V(W/2,0.02,0.52),"宽 72",0.09,V(0,0.08,0));
  dim(g,V(-0.56,0,0.05),V(-0.56,1.16,0.05),"高约116",0.09,V(0.08,0,0),V(-0.04,0,0));
  return {group:g,target:V(0,0.60,0),dist:2.6,
    name:"配电箱 · 活动配电柜", dims:"72 × 36 × 约116 cm",
    sub:"灰色钢制配电箱：防雨顶盖、上门带电压表指示灯和空开窗，下排插座面板红 380、蓝 220 工业插座加五孔，侧面出线。无文字。",
    specs:[["箱体","72×36×约116 cm（推算待确认）"],["上部","电压表 · 指示灯 · 空开"],["插座","红380V×2 蓝220V×2 五孔×4"],["箱体","钢制烤漆 · 防雨顶盖"],["支脚","四脚落地"]],
    note:"<b>待确认：</b>尺寸和插座配置是按常见活动配电柜推算的；你们用的是这种灰柜、黄色工地箱还是航空箱式配电，告诉我对款。"};
}

var rampStripeTex=makeTex(512,128,function(g,w,h){
  g.fillStyle="#e8b40f"; g.fillRect(0,0,w,h);
  g.fillStyle="#191a1c";
  for(var x=-h;x<w+h;x+=128){
    g.beginPath();
    g.moveTo(x,h); g.lineTo(x+64,h); g.lineTo(x+64+h,0); g.lineTo(x+h,0);
    g.closePath(); g.fill();
  }
  noiseOver(g,w,h,700,["#3a3a34","#c99a0c"],0.3,2.4);
});
rampStripeTex.wrapS=rampStripeTex.wrapT=THREE.RepeatWrapping;
function cableRampUnit(){
  var g=new THREE.Group();
  var shape=new THREE.Shape();                                    /* 梯形截面 */
  shape.moveTo(-0.135,0); shape.lineTo(0.135,0);
  shape.lineTo(0.085,0.052); shape.lineTo(-0.085,0.052); shape.closePath();
  var body=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:1.0,bevelEnabled:false}),
    new THREE.MeshStandardMaterial({color:0x1d1e20,roughness:0.88,metalness:0}));
  body.rotation.y=Math.PI/2; body.position.x=-0.5;
  body.castShadow=true; body.receiveShadow=true; g.add(body);
  var lidTex=rampStripeTex.clone(); lidTex.needsUpdate=true; lidTex.repeat.set(1,1);
  var lid=new THREE.Mesh(new THREE.BoxGeometry(0.97,0.014,0.165),
    [M.rubber,M.rubber,new THREE.MeshStandardMaterial({map:lidTex,roughness:0.8,metalness:0}),
     M.rubber,M.rubber,M.rubber]);
  lid.position.y=0.058; lid.castShadow=true; lid.receiveShadow=true; g.add(lid);  /* 黄黑斜纹盖板 */
  for(var x=-0.42;x<=0.43;x+=0.12){                               /* 坡面防滑槽 */
    [-1,1].forEach(function(s){
      var rib=box(g,0.035,0.006,0.075,M.cabDark,x,0.027,s*0.112);
      rib.rotation.x=s*0.80;
    });
  }
  [-0.34,0,0.34].forEach(function(x){                              /* 盖板铰链销 */
    cyl(g,0.009,0.09,M.steel,x,0.056,-0.088,0,0,Math.PI/2,10);
  });
  [-1,1].forEach(function(s){                                      /* 端头拼接扣 */
    box(g,0.035,0.03,0.07,M.plastic2,s*0.51,0.022,0.07);
    box(g,0.035,0.03,0.07,M.plastic2,s*0.51,0.022,-0.07);
  });
  return g;
}
function buildCableRamp(){
  var g=new THREE.Group();
  [-0.525,0.525].forEach(function(x){
    var u=cableRampUnit(); u.position.x=x; g.add(u);
  });
  tube(g,V(-0.32,0.016,-0.92),V(-0.32,0.016,0.92),0.016,M.rubber,12);   /* 压在下面的主电缆 */
  tube(g,V(0.28,0.011,-0.88),V(0.28,0.011,0.88),0.010,M.rubber,10);
  tube(g,V(0.42,0.009,-0.84),V(0.42,0.009,0.84),0.008,
    new THREE.MeshStandardMaterial({color:0xc25a14,roughness:0.8,metalness:0}),8);
  dim(g,V(-0.5,0.02,0.55),V(0.5,0.02,0.55),"单块长 1.0 m",0.10,V(0,0.09,0));
  dim(g,V(1.35,0.02,-0.135),V(1.35,0.02,0.135),"宽 27",0.09,V(0,0.08,0));
  return {group:g,target:V(0,0.10,0),dist:3.0,
    name:"过线板 · 黄黑斜纹", dims:"单块 100 × 27 × 6.5 cm · 图中 2 块拼接",
    sub:"地面过线保护板：黑色梯形坡体、黄黑斜纹翻盖盖板、端头拼接扣，电缆从线槽里穿过。通道、观众区过线防踩防绊，图里 2 块拼着压三根线。",
    specs:[["单块","100×27×6.5 cm（推算待确认）"],["线槽","2 槽（推算待确认）"],["盖板","黄黑斜纹 · 铰链翻盖"],["拼接","端头互扣加长"],["材质","橡胶 / PVC"]],
    note:"<b>待确认：</b>长度宽度槽数按常见款推算；你们是 1 米两槽还是小号单槽，告诉我改。"};
}

function buildFlightCaseAlone(){
  var g=new THREE.Group();
  g.add(buildFlightCase(0.88,0.58,0.58,0.10,true));               /* 与线阵底座同款，无喷字 */
  dim(g,V(-0.44,0.02,0.60),V(0.44,0.02,0.60),"宽 88 cm",0.10,V(0,0.09,0));
  dim(g,V(-0.68,0,0.05),V(-0.68,0.68,0.05),"高 68",0.10,V(0.09,0,0),V(-0.05,0,0));
  dim(g,V(0.68,0.02,-0.29),V(0.68,0.02,0.29),"深 58",0.10,V(0,0.09,0));
  return {group:g,target:V(0,0.36,0),dist:2.3,
    name:"航空箱 · 设备箱", dims:"88 × 58 × 68 cm（含脚轮）",
    sub:"黑蜂窝板航空箱：铝包边、球形包角、蝴蝶锁扣、两侧弹簧提手、四只万向轮，和线阵地面叠放的底座箱同款，单独成件。箱体无喷字。",
    specs:[["尺寸","88×58×68 cm 含脚轮"],["板材","黑色蜂窝板"],["五金","铝包边 · 球包角 · 蝴蝶锁"],["提手","两侧弹簧提手"],["脚轮","4 只万向轮"]],
    note:"<b>用法：</b>装灯光音响、垫线阵和全频、控台边堆放都用它；要其他尺寸（灯箱/线材箱）报长宽高加规格。"};
}


/* ================================================================
   素材 9 · 特效设备（烟雾机 / 干冰机 / 泡泡机 / 雪花机 /
   电子冷焰火 / CO2气柱 / 礼炮 / 彩烟机）
   每件可开关效果：粒子为参数化循环（数量受控、手机不卡），
   机器画面无文字。尺寸按租赁常见款推算，规格表注明待确认。
   ================================================================ */
var softDotTex=makeTex(128,128,function(g,w,h){
  var gr=g.createRadialGradient(64,64,2,64,64,62);
  gr.addColorStop(0,"rgba(255,255,255,1)");
  gr.addColorStop(0.45,"rgba(255,255,255,0.55)");
  gr.addColorStop(1,"rgba(255,255,255,0)");
  g.fillStyle=gr; g.fillRect(0,0,w,h);
});
function fxSeeds(n){
  var a=[];
  for(var i=0;i<n;i++) a.push({seed:Math.random(),a:Math.random()*Math.PI*2,
    r:Math.sqrt(Math.random()),s2:Math.random(),s3:Math.random()});
  return a;
}
function cloudSprites(g,n,color){
  var arr=fxSeeds(n);
  arr.forEach(function(q){
    var m=new THREE.SpriteMaterial({map:softDotTex,color:color,transparent:true,
      opacity:0,depthWrite:false});
    q.s=new THREE.Sprite(m); q.s.renderOrder=12; _ebMarkEffect(q.s); g.add(q.s);
  });
  return arr;
}
function pointsCloud(g,n,size,color,opacity,additive){
  var geo=new THREE.BufferGeometry();
  var pos=new Float32Array(n*3);
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  var mat=new THREE.PointsMaterial({size:size,map:softDotTex,color:color,transparent:true,
    opacity:opacity,depthWrite:false,sizeAttenuation:true,
    blending:additive?THREE.AdditiveBlending:THREE.NormalBlending});
  var pts=new THREE.Points(geo,mat);
  pts.frustumCulled=false; pts.renderOrder=13; _ebMarkEffect(pts); g.add(pts);
  return {geo:geo,pos:pos,seeds:fxSeeds(n)};
}
function setPoint(P,i,x,y,z){ P.pos[i*3]=x; P.pos[i*3+1]=y; P.pos[i*3+2]=z; }
function fxTick(update){
  update(0.4);
  var t0=performance.now()-400;
  return function(now){ if(!_ebEffectsOn) return false; update((now-t0)/1000); return true; };
}
function fxFeet(g,W,D){
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    cyl(g,0.022,0.025,M.rubber,sx*(W/2-0.045),0.013,sz*(D/2-0.045),0,0,0,12);
  });});
}
function fxHandle(g,len,y,z){
  [-1,1].forEach(function(s){
    box(g,0.035,0.035,0.05,M.plastic,0,y+0.012,z+s*len/2);
    tube(g,V(0,y+0.02,z+s*len/2),V(0,y+0.085,z+s*(len/2-0.025)),0.011,M.blackMetal,10);
  });
  tube(g,V(0,y+0.085,z-len/2+0.025),V(0,y+0.085,z+len/2-0.025),0.013,M.plastic,12);
}
function fxVents(g,x,y,z,n,len){
  for(var i=0;i<n;i++) box(g,0.008,0.011,len,M.cabDark,x,y-i*0.026,z);
}
function fxPanel(g,x,y,z,w){
  box(g,w,0.012,0.105,M.plastic,x,y,z);
  var disp=box(g,w*0.42,0.008,0.052,
    new THREE.MeshStandardMaterial({color:0x0d2c4a,emissive:0x1d6fd1,emissiveIntensity:0.9,roughness:0.3}),
    x-w*0.22,y+0.008,z);
  disp.castShadow=false;
  for(var i=0;i<4;i++)
    cyl(g,0.009,0.010,i?M.plastic2:M.orange,x+w*0.08+i*0.032,y+0.009,z+0.018,0,0,0,10);
  cyl(g,0.016,0.016,M.plastic2,x+w*0.30,y+0.010,z-0.026,0,0,0,14);
}
function fxCable(g,x,y,z){
  cable(g,[V(x,y,z),V(x+0.16,0.05,z-0.14),V(x+0.38,0.012,z-0.30),V(x+0.62,0.012,z-0.18)],0.008);
}

function buildFogMachine(on){
  var g=new THREE.Group();
  var W=0.30,D=0.55,H=0.25,base=0.025;
  fxFeet(g,W,D);
  rbox(g,W,H,D,0.022,M.blackMetal,0,base+H/2,0);
  rbox(g,W-0.03,0.025,D-0.06,0.010,M.plastic2,0,base+H+0.006,0);   /* 顶盖 */
  box(g,W-0.05,H-0.06,0.018,M.plastic,0,base+H/2,D/2+0.004);       /* 前面板 */
  cyl(g,0.062,0.025,M.plastic2,0,0.16,D/2+0.016,Math.PI/2,0,0,24);
  var noz=put(g,new THREE.CylinderGeometry(0.026,0.048,0.085,24),M.steel,0,0.16,D/2+0.055);
  noz.rotation.x=Math.PI/2;                                          /* 喷雾口 */
  cyl(g,0.019,0.012,M.hole,0,0.16,D/2+0.098,Math.PI/2,0,0,18);
  fxVents(g,W/2+0.002,0.22,0.05,5,0.30);
  fxVents(g,-W/2-0.002,0.22,0.05,5,0.30);
  var tank=rbox(g,0.20,0.105,0.20,0.025,
    new THREE.MeshStandardMaterial({color:0xd8e2e4,roughness:0.25,metalness:0,
      transparent:true,opacity:0.72}),0,base+H+0.065,-0.165);       /* 顶部油桶 */
  tank.castShadow=false;
  rbox(g,0.185,0.055,0.185,0.018,
    new THREE.MeshStandardMaterial({color:0x9fc4cc,roughness:0.3,metalness:0,
      transparent:true,opacity:0.8}),0,base+H+0.042,-0.165);
  cyl(g,0.032,0.028,M.plastic,0.055,base+H+0.13,-0.165,0,0,0,16);   /* 油桶盖 */
  fxHandle(g,0.24,base+H+0.018,0.10);
  fxPanel(g,0,base+H+0.022,-0.015,0.20);
  fxCable(g,0.08,0.10,-D/2);
  var tick=null;
  if(on){
    var cloud=cloudSprites(g,38,0xf2f5f7);
    tick=fxTick(function(t){
      cloud.forEach(function(q){
        var p=(q.seed+t*0.20)%1, spread=0.035+0.36*p;
        q.s.position.set(Math.cos(q.a)*q.r*spread,
          0.16+0.95*p*p+Math.sin(q.a)*q.r*spread*0.72+0.10*p,
          D/2+0.10+1.85*p);
        var sc=0.16+0.85*p; q.s.scale.set(sc,sc*0.82,1);
        q.s.material.opacity=0.50*Math.sin(Math.PI*Math.pow(p,0.72));
        q.s.material.rotation=q.a+t*0.12*(q.s2-0.5);
      });
    });
  }
  dim(g,V(-W/2,0.02,0.52),V(W/2,0.02,0.52),"宽 30",0.10,V(0,0.09,0));
  dim(g,V(-0.34,0.02,-D/2),V(-0.34,0.02,D/2),"长 55",0.10,V(0,0.09,0));
  return {group:g,tick:tick,target:on?V(0,0.48,0.62):V(0,0.20,0),dist:on?3.6:1.8,
    name:"烟雾机"+(on?" · 喷烟中":""), dims:"约 55 × 30 × 28 cm",
    sub:"黑色烟雾机：前端喷雾口、顶部半透明油桶和提手、控制面板带显示屏、两侧散热孔。开效果时白色烟雾向前喷出再升腾散开，给光束灯打光路。",
    specs:[["机箱","约 55×30×28 cm（推算待确认）"],["功率","常见 1500W（推算待确认）"],["油桶","顶部烟油桶"],["控制","面板 + 显示屏"],["效果","白色烟雾 · 可开关"]],
    note:"<b>待确认：</b>尺寸功率按常见 1500W 烟雾机推算；你们是普通烟雾机还是薄雾机（haze），告诉我对款。"};
}

function buildDryIce(on){
  var g=new THREE.Group();
  var W=0.68,D=0.46,H=0.50,base=0.10;
  var stainless=new THREE.MeshStandardMaterial({color:0xb6bcc2,metalness:0.85,roughness:0.34});
  flightCaster(g,-W/2+0.09,D/2-0.08,0.3); flightCaster(g,W/2-0.09,D/2-0.08,-0.2);
  flightCaster(g,-W/2+0.09,-D/2+0.08,-0.15); flightCaster(g,W/2-0.09,-D/2+0.08,0.25);
  rbox(g,W,H,D,0.025,stainless,0,base+H/2,0);
  box(g,W+0.012,0.035,D+0.012,M.blackMetal,0,base+0.035,0);         /* 底部黑边 */
  rbox(g,W-0.04,0.055,D-0.04,0.018,M.blackMetal,0,base+H+0.028,0);  /* 顶部投冰盖 */
  box(g,0.34,0.018,0.24,M.plastic2,0,base+H+0.062,-0.02);
  tube(g,V(-0.11,base+H+0.085,0.13),V(0.11,base+H+0.085,0.13),0.011,M.chrome,10); /* 盖提手 */
  [-1,1].forEach(function(s){
    tube(g,V(s*0.11,base+H+0.055,0.13),V(s*0.11,base+H+0.085,0.13),0.008,M.chrome,8);
    box(g,0.07,0.09,0.018,M.steel,s*0.22,base+H-0.02,D/2+0.006);    /* 前搭扣 */
    box(g,0.09,0.035,0.02,M.steel,s*0.20,base+H+0.03,-D/2-0.004);   /* 后铰链 */
  });
  rbox(g,0.24,0.15,0.016,0.008,M.plastic,0.16,base+H-0.14,D/2+0.006); /* 前控制面板 */
  var disp=box(g,0.09,0.045,0.008,
    new THREE.MeshStandardMaterial({color:0x0d2c4a,emissive:0x1d6fd1,emissiveIntensity:0.9,roughness:0.3}),
    0.10,base+H-0.11,D/2+0.016);
  disp.castShadow=false;
  cyl(g,0.026,0.025,M.plastic2,0.225,base+H-0.15,D/2+0.018,Math.PI/2,0,0,18);
  [[0.07,0xff2e1e],[0.12,0x27d95f]].forEach(function(q){
    var l=put(g,new THREE.SphereGeometry(0.011,12,8),
      new THREE.MeshStandardMaterial({color:q[1],emissive:q[1],emissiveIntensity:0.8,roughness:0.3}),
      q[0],base+H-0.19,D/2+0.016); l.castShadow=false;
  });
  fxVents(g,-W/2-0.002,base+H-0.10,0,6,0.28);
  cyl(g,0.085,0.05,M.blackMetal,W/2+0.018,0.34,0.05,0,0,Math.PI/2,26); /* 侧面出雾口 */
  cyl(g,0.068,0.056,M.hole,W/2+0.022,0.34,0.05,0,0,Math.PI/2,22);
  cable(g,[V(W/2+0.03,0.34,0.05),V(W/2+0.22,0.30,0.14),V(W/2+0.34,0.14,0.30),
           V(W/2+0.30,0.065,0.52)],0.052,M.plastic);                  /* 出雾软管 */
  var tick=null;
  if(on){
    var cloud=cloudSprites(g,46,0xeef3f6);
    tick=fxTick(function(t){
      cloud.forEach(function(q){
        var p=(q.seed+t*0.13)%1;
        var ang=-0.5+q.s3*2.2, dist=0.12+1.75*p;                     /* 向前和两侧贴地漫开 */
        q.s.position.set(0.45+Math.sin(ang)*dist*0.85,
          0.075+0.09*(1-p)+q.s2*0.055,
          0.42+Math.cos(ang)*dist*0.72);
        q.s.scale.set(0.38+1.25*p,0.15+0.26*p,1);
        q.s.material.opacity=0.42*Math.sin(Math.PI*Math.pow(p,0.8));
        q.s.material.rotation=(q.s2-0.5)*0.5;
      });
    });
  }
  dim(g,V(-W/2,0.02,0.55),V(W/2,0.02,0.55),"宽 68",0.11,V(0,0.10,0));
  dim(g,V(-0.55,0,0.05),V(-0.55,0.68,0.05),"高约68",0.11,V(0.10,0,0),V(-0.05,0,0));
  return {group:g,tick:tick,target:on?V(0.15,0.36,0.45):V(0,0.36,0),dist:on?4.0:2.4,
    name:"干冰机"+(on?" · 地面低雾":""), dims:"约 68 × 46 × 68 cm（含轮）",
    sub:"不锈钢干冰机：顶部投冰盖带搭扣、侧面出雾口接软管、前面控制面板、底部四只轮子。开效果时白雾贴着地面漫开，婚礼新人入场那种云海。",
    specs:[["机箱","约 68×46×68 cm 含轮（推算待确认）"],["材质","不锈钢 + 黑色盖"],["出雾","侧面口 + 软管"],["移动","4 只万向轮"],["效果","贴地低雾 · 可开关"]],
    note:"<b>待确认：</b>尺寸按常见干冰机推算；你们用干冰机还是水雾机、出雾口在哪边，告诉我对款。"};
}

function buildBubble(on){
  var g=new THREE.Group();
  var W=0.37,D=0.31,H=0.34,base=0.025;
  fxFeet(g,W,D);
  rbox(g,W,H,D,0.025,M.blackMetal,0,base+H/2,0);
  box(g,W-0.04,H-0.05,0.018,M.plastic,0,base+H/2,D/2+0.004);
  var cy=0.20,fz=D/2+0.018;
  cyl(g,0.132,0.018,M.cabDark,0,cy,fz,Math.PI/2,0,0,36);            /* 风扇腔 */
  put(g,new THREE.TorusGeometry(0.132,0.013,12,40),M.plastic2,0,cy,fz+0.010);
  for(var i=0;i<8;i++){                                               /* 风扇网罩辐条 */
    var a=i/8*Math.PI*2;
    tube(g,V(0,cy,fz+0.012),V(Math.cos(a)*0.128,cy+Math.sin(a)*0.128,fz+0.012),0.0035,M.steel,6);
  }
  [0.055,0.095].forEach(function(r){
    put(g,new THREE.TorusGeometry(r,0.003,6,36),M.steel,0,cy,fz+0.013);
  });
  cyl(g,0.032,0.03,M.plastic2,0,cy,fz+0.016,Math.PI/2,0,0,18);      /* 风扇毂 */
  for(var k=0;k<10;k++){                                              /* 一圈出泡环 */
    var a2=k/10*Math.PI*2+0.3;
    put(g,new THREE.TorusGeometry(0.020,0.0035,6,16),M.chrome,
      Math.cos(a2)*0.108,cy+Math.sin(a2)*0.108,fz+0.020);
  }
  var tank=rbox(g,0.26,0.09,0.20,0.020,
    new THREE.MeshStandardMaterial({color:0xbfe0ea,roughness:0.2,metalness:0,
      transparent:true,opacity:0.66}),0,base+H+0.050,-0.02);         /* 顶部泡泡液盒 */
  tank.castShadow=false;
  rbox(g,0.245,0.045,0.185,0.014,
    new THREE.MeshStandardMaterial({color:0x5fa8c4,roughness:0.25,metalness:0,
      transparent:true,opacity:0.85}),0,base+H+0.032,-0.02);
  box(g,0.27,0.018,0.21,M.plastic,0,base+H+0.102,-0.02);
  fxVents(g,W/2+0.002,0.28,-0.02,4,0.18);
  fxPanel(g,0.02,base+H+0.008,0.115,0.16);
  fxCable(g,-0.08,0.09,-D/2);
  var tick=null;
  if(on){
    var geo=new THREE.SphereGeometry(1,18,12);
    var mat=new THREE.MeshStandardMaterial({color:0xcfe9f7,roughness:0.06,metalness:0,
      transparent:true,opacity:0.30,depthWrite:false,envMapIntensity:1.6});
    var bubbles=fxSeeds(42);
    bubbles.forEach(function(q){
      q.m=new THREE.Mesh(geo,mat); q.m.renderOrder=12; _ebMarkEffect(q.m); g.add(q.m);
      q.size=0.018+q.s3*0.030;
    });
    tick=fxTick(function(t){
      bubbles.forEach(function(q){
        var p=(q.seed+t*0.11)%1;
        q.m.position.set(
          Math.cos(q.a)*q.r*(0.07+0.62*p)+Math.sin(t*1.3+q.seed*20)*0.055*p,
          cy+1.25*p+Math.sin(q.a)*0.20*p+Math.sin(t*2+q.seed*30)*0.035,
          fz+0.06+1.55*p);
        var sc=q.size*(0.65+0.65*p); q.m.scale.set(sc,sc,sc);
      });
    });
  }
  dim(g,V(-W/2,0.02,0.48),V(W/2,0.02,0.48),"宽 37",0.10,V(0,0.09,0));
  dim(g,V(0.36,0,0.02),V(0.36,0.47,0.02),"高约47",0.10,V(0.09,0,0),V(0.05,0,0));
  return {group:g,tick:tick,target:on?V(0,0.68,0.55):V(0,0.24,0),dist:on?3.5:1.8,
    name:"泡泡机"+(on?" · 出泡中":""), dims:"约 37 × 31 × 47 cm",
    sub:"黑色泡泡机：圆形风扇出泡口带网罩和一圈出泡环，顶部半透明泡泡液盒。开效果时半透明泡泡向前飘散上升，婚礼和儿童活动用。",
    specs:[["机箱","约 37×31×47 cm（推算待确认）"],["出泡口","圆形风扇 + 出泡环"],["液盒","顶部泡泡液盒"],["效果","飘散泡泡 · 可开关"]],
    note:"<b>待确认：</b>尺寸按常见泡泡机推算；你们是单风扇还是双风扇大泡泡机，告诉我对款。"};
}

function buildSnow(on){
  var g=new THREE.Group();
  var W=0.33,D=0.56,H=0.37,base=0.025;
  fxFeet(g,W,D);
  rbox(g,W,H,D,0.025,M.blackMetal,0,base+H/2,0);
  box(g,W-0.04,H-0.05,0.02,M.plastic,0,base+H/2,D/2+0.005);
  var cy=0.24,fz=D/2+0.02;
  cyl(g,0.125,0.035,M.cabDark,0,cy,fz,Math.PI/2,0,0,36);            /* 喷雪口 */
  put(g,new THREE.TorusGeometry(0.125,0.014,12,40),M.plastic2,0,cy,fz+0.018);
  for(var i=0;i<6;i++){                                               /* 口内导流片 */
    var a=i/6*Math.PI;
    tube(g,V(Math.cos(a)*-0.115,cy+Math.sin(a)*-0.115,fz+0.020),
           V(Math.cos(a)*0.115,cy+Math.sin(a)*0.115,fz+0.020),0.004,M.steel,6);
  }
  cyl(g,0.038,0.05,M.steel,0,cy,fz+0.025,Math.PI/2,0,0,18);         /* 中心喷嘴 */
  fxVents(g,W/2+0.002,0.32,0.02,6,0.34);
  fxVents(g,-W/2-0.002,0.32,0.02,6,0.34);
  var tank=rbox(g,0.22,0.10,0.20,0.022,
    new THREE.MeshStandardMaterial({color:0xd8e2e4,roughness:0.25,metalness:0,
      transparent:true,opacity:0.72}),0,base+H+0.058,-0.16);
  tank.castShadow=false;
  cyl(g,0.032,0.028,M.plastic,0.05,base+H+0.12,-0.16,0,0,0,16);
  fxHandle(g,0.26,base+H+0.01,0.10);
  fxPanel(g,0,base+H+0.014,-0.02,0.20);
  fxCable(g,0.08,0.10,-D/2);
  var tick=null;
  if(on){
    var P=pointsCloud(g,640,0.046,0xffffff,0.95,false);
    tick=fxTick(function(t){
      P.seeds.forEach(function(q,i){
        var p=(q.seed+t*0.16)%1, spread=0.05+0.72*p;
        var y=cy+1.45*Math.sin(Math.min(1,p*1.12)*Math.PI*0.60)-0.95*p*p
              +Math.sin(q.a)*q.r*spread*0.55;
        setPoint(P,i,
          Math.cos(q.a)*q.r*spread+Math.sin(t*1.7+q.seed*40)*0.05*p,
          Math.max(0.025,y),
          fz+0.06+2.15*p);
      });
      P.geo.attributes.position.needsUpdate=true;
    });
  }
  dim(g,V(-W/2,0.02,0.55),V(W/2,0.02,0.55),"宽 33",0.10,V(0,0.09,0));
  dim(g,V(-0.36,0.02,-D/2),V(-0.36,0.02,D/2),"长 56",0.10,V(0,0.09,0));
  return {group:g,tick:tick,target:on?V(0,0.72,0.75):V(0,0.24,0),dist:on?4.1:2.0,
    name:"雪花机"+(on?" · 飘雪中":""), dims:"约 56 × 33 × 50 cm",
    sub:"黑色雪花机：前端大喷雪口带导流片和中心喷嘴，顶部雪花油桶、提手和控制面板。开效果时白色雪片喷出后飘落，冬季和婚礼氛围用。",
    specs:[["机箱","约 56×33×50 cm（推算待确认）"],["喷口","前端圆口 + 导流片"],["油桶","顶部雪花油桶"],["效果","飘落雪片 · 可开关"]],
    note:"<b>待确认：</b>尺寸按常见雪花机推算；喷雪距离和机器大小本地款不同，告诉我再调。"};
}

function buildSpark(on){
  var g=new THREE.Group();
  var W=0.23,D=0.23,H=0.27,base=0.025;
  fxFeet(g,W,D);
  rbox(g,W,H,D,0.018,M.blackMetal,0,base+H/2,0);
  box(g,W-0.03,0.02,D-0.03,M.plastic2,0,base+H+0.005,0);
  cyl(g,0.055,0.025,M.plastic,0,base+H+0.025,0.02,0,0,0,24);        /* 喷口座 */
  var noz=put(g,new THREE.CylinderGeometry(0.020,0.038,0.065,24),M.steel,0,base+H+0.065,0.02);
  cyl(g,0.013,0.010,M.hole,0,base+H+0.10,0.02,0,0,0,14);
  rbox(g,0.15,0.10,0.014,0.006,M.plastic,0,0.20,D/2+0.005);         /* 前面板 */
  var disp=box(g,0.075,0.038,0.008,
    new THREE.MeshStandardMaterial({color:0x2a1405,emissive:0xff8a1d,emissiveIntensity:0.95,roughness:0.3}),
    -0.02,0.225,D/2+0.014);
  disp.castShadow=false;
  for(var i=0;i<3;i++) cyl(g,0.009,0.012,M.plastic2,-0.04+i*0.035,0.175,D/2+0.014,Math.PI/2,0,0,10);
  cyl(g,0.014,0.018,M.orange,0.055,0.225,D/2+0.014,Math.PI/2,0,0,12);
  fxVents(g,W/2+0.002,0.24,0,5,0.14);
  tube(g,V(-0.07,base+H+0.02,-0.085),V(-0.07,base+H+0.075,-0.085),0.008,M.blackMetal,8);
  tube(g,V(0.07,base+H+0.02,-0.085),V(0.07,base+H+0.075,-0.085),0.008,M.blackMetal,8);
  tube(g,V(-0.07,base+H+0.075,-0.085),V(0.07,base+H+0.075,-0.085),0.010,M.plastic,10); /* 提手 */
  fxCable(g,0.05,0.07,-D/2);
  var tick=null;
  if(on){
    /* 只做火花本身，不加光柱：加密金色粒子 + 白亮芯 + 拖尾线 */
    var gold=pointsCloud(g,1150,0.044,0xffb52e,1,true);
    var white=pointsCloud(g,400,0.027,0xfff0c0,1,true);
    var trailSeeds=fxSeeds(640);
    var trailGeo=new THREE.BufferGeometry();
    var trailPos=new Float32Array(trailSeeds.length*6);
    trailGeo.setAttribute("position",new THREE.BufferAttribute(trailPos,3));
    var trails=new THREE.LineSegments(trailGeo,new THREE.LineBasicMaterial({
      color:0xffc44d,transparent:true,opacity:0.85,depthWrite:false,
      blending:THREE.AdditiveBlending}));
    trails.frustumCulled=false; trails.renderOrder=13; _ebMarkEffect(trails); g.add(trails);
    function sparkPos(q,p){
      var Hh=1.65+1.0*q.s2;
      var dist=(0.015+0.42*q.r)*p;
      return [Math.cos(q.a)*dist,0.40+Hh*(1-Math.pow(2*p-1,2)),0.02+Math.sin(q.a)*dist];
    }
    function fill(P,t,speed){
      P.seeds.forEach(function(q,i){
        var v=sparkPos(q,(q.seed+t*speed)%1);
        setPoint(P,i,v[0],v[1],v[2]);
      });
      P.geo.attributes.position.needsUpdate=true;
    }
    tick=fxTick(function(t){
      fill(gold,t,0.55); fill(white,t,0.62);
      trailSeeds.forEach(function(q,i){
        var p=(q.seed+t*0.55)%1;
        var a=sparkPos(q,p), b=sparkPos(q,Math.max(0,p-0.024));
        trailPos.set(a,i*6); trailPos.set(b,i*6+3);
      });
      trailGeo.attributes.position.needsUpdate=true;
    });
  }
  dim(g,V(-W/2,0.02,0.42),V(W/2,0.02,0.42),"宽 23",0.10,V(0,0.09,0));
  if(on) dim(g,V(0.78,0,0),V(0.78,2.7,0),"火花约2.5m",0.13,V(0.11,0,0),V(0.08,0,0));
  return {group:g,tick:tick,target:on?V(0,1.30,0):V(0,0.20,0),dist:on?4.6:1.5,
    name:"电子冷焰火"+(on?" · 喷泉中":""), dims:"底座约 23 × 23 × 32 cm",
    sub:"黑色电子冷焰火机：顶部喷口、前面显示屏和按键、后提手。开效果时金色火花喷泉冲起再落下，冷焰火不烫手，开业剪彩一排摆开。",
    specs:[["底座","约 23×23×32 cm（推算待确认）"],["喷口","顶部单喷口"],["火花高","约 2.5 m（推算待确认）"],["效果","金色火花喷泉 · 可开关"]],
    note:"<b>待确认：</b>底座和火花高度按常见冷焰火机推算；你们常用几米档、单头还是双头，告诉我再调。"};
}

function buildCO2(on){
  var g=new THREE.Group();
  /* 气柱机方盒 */
  var mx=0,W=0.33,D=0.29,H=0.23,base=0.025;
  var machine=new THREE.Group(); machine.position.x=mx; g.add(machine);
  fxFeet(machine,W,D);
  rbox(machine,W,H,D,0.020,M.blackMetal,0,base+H/2,0);
  box(machine,W-0.04,0.018,D-0.04,M.plastic2,0,base+H+0.004,0);
  cyl(machine,0.075,0.028,M.plastic,0,base+H+0.025,0,0,0,0,26);
  put(machine,new THREE.CylinderGeometry(0.034,0.062,0.11,26),M.steel,0,base+H+0.09,0); /* 气柱喷口 */
  cyl(machine,0.024,0.012,M.hole,0,base+H+0.148,0,0,0,0,18);
  rbox(machine,0.17,0.09,0.014,0.006,M.plastic,0.02,0.16,D/2+0.005);
  var disp=box(machine,0.08,0.036,0.008,
    new THREE.MeshStandardMaterial({color:0x0d2c4a,emissive:0x1d6fd1,emissiveIntensity:0.9,roughness:0.3}),
    -0.01,0.185,D/2+0.014);
  disp.castShadow=false;
  cyl(machine,0.015,0.018,M.orange,0.075,0.16,D/2+0.014,Math.PI/2,0,0,12);
  fxVents(machine,W/2+0.002,0.20,0,4,0.17);
  fxCable(machine,0.06,0.08,-D/2);   /* 只留气柱机本体，不放气瓶（用户纠正） */
  var tick=null;
  if(on){
    var cloud=cloudSprites(g,72,0xf4f8fa);
    tick=fxTick(function(t){
      cloud.forEach(function(q){
        var p=(q.seed+t*0.72)%1, spread=0.025+0.30*p;
        q.s.position.set(mx+Math.cos(q.a)*q.r*spread,
          0.42+3.05*p,
          Math.sin(q.a)*q.r*spread);
        var sc=0.17+0.62*p; q.s.scale.set(sc,sc*1.25,1);
        q.s.material.opacity=0.68*(1-p)*Math.min(1,p*8+0.25);
        q.s.material.rotation=q.a+t*0.6*(q.s2-0.5);
      });
    });
  }
  dim(g,V(-W/2,0.02,0.44),V(W/2,0.02,0.44),"宽 33",0.11,V(0,0.10,0));
  if(on) dim(g,V(-0.72,0,0),V(-0.72,3.45,0),"气柱约3m",0.14,V(0.11,0,0),V(-0.07,0,0));
  return {group:g,tick:tick,target:on?V(0,1.70,0):V(0,0.20,0),dist:on?6.2:1.7,
    name:"CO2气柱"+(on?" · 冲天中":""), dims:"气柱机约 33 × 29 × 38 cm",
    sub:"舞台 CO2 气柱机方盒带顶部喷口，只留机器本体、不放气瓶。开效果时白色气雾柱直冲上天，没有光柱，电音节和开场爆发用。",
    specs:[["气柱机","约 33×29×38 cm（推算待确认）"],["喷口","顶部单喷口"],["气柱高","约 3 m（推算待确认）"],["效果","白色气雾柱 · 可开关"]],
    note:"<b>待确认：</b>机器尺寸按常见款推算；你们是单头气柱还是双头，告诉我对款。"};
}

function buildConfetti(on){
  var g=new THREE.Group();
  /* 底座箱 + 轮 + 斜置炮筒 */
  rbox(g,0.46,0.20,0.62,0.022,M.blackMetal,0,0.16,-0.08);
  box(g,0.40,0.018,0.54,M.plastic2,0,0.268,-0.08);
  [-1,1].forEach(function(s){
    cyl(g,0.075,0.035,M.rubber,s*0.245,0.075,-0.28,0,0,Math.PI/2,24); /* 后轮 */
    cyl(g,0.032,0.040,M.steel,s*0.245,0.075,-0.28,0,0,Math.PI/2,14);
    box(g,0.05,0.07,0.05,M.blackMetal,s*0.17,0.035,0.16);             /* 前支脚 */
    box(g,0.035,0.34,0.035,M.blackMetal,s*0.15,0.40,-0.10);           /* 炮筒支架 */
  });
  tube(g,V(-0.15,0.56,-0.10),V(0.15,0.56,-0.10),0.014,M.steel,10);    /* 转轴 */
  tube(g,V(-0.15,0.27,0.12),V(-0.15,0.50,-0.08),0.010,M.steel,8);
  tube(g,V(0.15,0.27,0.12),V(0.15,0.50,-0.08),0.010,M.steel,8);
  var barrel=new THREE.Group(); barrel.position.set(0,0.56,-0.10);
  barrel.rotation.x=0.62; g.add(barrel);                               /* 炮筒仰角约55° */
  cyl(barrel,0.062,0.88,M.plastic2,0,0.26,0,0,0,0,28);
  cyl(barrel,0.070,0.10,M.blackMetal,0,-0.14,0,0,0,0,28);              /* 筒尾气室 */
  put(barrel,new THREE.TorusGeometry(0.064,0.010,10,28),M.orange,0,0.68,0,Math.PI/2,0,0);
  cyl(barrel,0.054,0.014,M.hole,0,0.705,0,0,0,0,24);                   /* 炮口 */
  [-0.02,0.30].forEach(function(y){
    put(barrel,new THREE.TorusGeometry(0.065,0.007,8,28),M.steel,0,y,0,Math.PI/2,0,0);
  });
  rbox(g,0.18,0.10,0.014,0.006,M.plastic,0.05,0.18,0.235);             /* 前控制面板 */
  cyl(g,0.018,0.02,M.orange,0.10,0.18,0.248,Math.PI/2,0,0,14);
  var disp=box(g,0.07,0.034,0.008,
    new THREE.MeshStandardMaterial({color:0x2a1405,emissive:0xff8a1d,emissiveIntensity:0.9,roughness:0.3}),
    0.0,0.195,0.248);
  disp.castShadow=false;
  fxCable(g,-0.10,0.10,-0.39);
  var tick=null;
  if(on){
    var colors=[0xd92b25,0xf2b01e,0x2468d8,0x1fa463,0x8a3fd1,0xf0f0f0];
    var mats=colors.map(function(c){
      return new THREE.MeshStandardMaterial({color:c,roughness:0.35,metalness:0.35,side:THREE.DoubleSide});
    });
    var pieceGeo=new THREE.PlaneGeometry(0.042,0.024);
    var streamerGeo=new THREE.PlaneGeometry(0.014,0.20);
    var pieces=fxSeeds(120);
    pieces.forEach(function(q,i){
      q.m=new THREE.Mesh(i<24?streamerGeo:pieceGeo,mats[i%6]);
      q.m.castShadow=false; q.m.renderOrder=12; _ebMarkEffect(q.m); g.add(q.m);
    });
    var mx0=0,my0=0.56+0.70*Math.cos(0.62),mz0=-0.10+0.70*Math.sin(0.62);
    tick=fxTick(function(t){
      pieces.forEach(function(q){
        var p=(q.seed+t*0.15)%1, spread=0.04+0.95*p;
        var y=my0+2.15*Math.sin(Math.min(1,p*1.06)*Math.PI*0.72)-1.15*p*p
              +Math.sin(q.a)*q.r*spread*0.45;
        q.m.position.set(
          mx0+Math.cos(q.a)*q.r*spread+Math.sin(t*2.2+q.seed*50)*0.06*p,
          Math.max(0.03,y),
          mz0+2.35*p+Math.sin(q.a)*0.18*p);
        q.m.rotation.set(t*(2+q.s2*5)+q.seed*20,t*(3+q.s3*6)+q.a,q.a+t*2);
      });
    });
  }
  dim(g,V(-0.42,0.02,-0.39),V(-0.42,0.02,0.23),"底座长 62",0.11,V(0,0.10,0));
  dim(g,V(0.48,0,0.05),V(0.48,1.13,0.05),"炮口约113",0.11,V(0.10,0,0),V(0.06,0,0));
  return {group:g,tick:tick,target:on?V(0,1.15,0.75):V(0,0.55,0),dist:on?5.4:2.7,
    name:"礼炮"+(on?" · 彩纸喷射":""), dims:"底座约 46×62 cm · 炮筒斜置",
    sub:"电子礼花炮：黑色底座箱带后轮，炮筒斜置在支架上、橙色炮口圈，前面控制面板。开效果时彩纸彩带冲出后飘落，开业、颁奖、婚礼高潮用。",
    specs:[["底座","约 46×62×27 cm（推算待确认）"],["炮筒","长约 88 cm 斜置（推算待确认）"],["仰角","约 55°"],["效果","彩纸彩带喷射 · 可开关"]],
    note:"<b>待确认：</b>尺寸按常见电子礼炮推算；你们是单管还是双管、气动还是电动，告诉我对款。"};
}


/* 彩烟机：黑色方盒机身 + 顶部单喷筒，筒身色环随彩烟颜色变。
   开效果时彩色烟柱直冲上天、顶部翻开并带少量彩纸；没有光柱。
   height 为烟柱总高（从地面算），paper:false 可只留彩烟。 */
var CAIYAN_COLORS={
  red:   ["红色",0xd92b25],
  blue:  ["蓝色",0x2468d8],
  green: ["绿色",0x159a5c],
  yellow:["黄色",0xf0b51d],
  purple:["紫色",0x7d3fd1],
  pink:  ["粉色",0xe85d9e],
  orange:["橙色",0xe96a17]
};
function _caiYanColorInfo(key){
  if(typeof key==="number") return ["自定义色",key];
  if(typeof key==="string"&&key.charAt(0)==="#")
    return ["自定义色",parseInt(key.slice(1),16)];
  return CAIYAN_COLORS[key]||CAIYAN_COLORS.red;
}
function buildColorSmoke(on,colorKey,height,paper){
  var g=new THREE.Group();
  var col=_caiYanColorInfo(colorKey);
  var plumeH=Math.max(1.2,height||4);
  var W=0.36,D=0.32,bodyH=0.26,base=0.025,mouthY=0.49;
  fxFeet(g,W,D);
  rbox(g,W,bodyH,D,0.020,M.blackMetal,0,base+bodyH/2,0);
  box(g,W-0.035,0.018,D-0.035,M.plastic2,0,base+bodyH+0.006,0);     /* 顶盖 */
  box(g,W-0.05,bodyH-0.055,0.016,M.plastic,0,base+bodyH/2,D/2+0.004);
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){          /* 箱体包角条 */
    box(g,0.018,bodyH-0.025,0.018,M.plastic2,sx*(W/2-0.010),base+bodyH/2,sz*(D/2-0.010));
  });});
  [-1,1].forEach(function(s){                                        /* 前搭扣 */
    box(g,0.038,0.060,0.012,M.steel,s*0.125,base+bodyH-0.035,D/2+0.012);
    box(g,0.020,0.030,0.006,M.cabDark,s*0.125,base+bodyH-0.035,D/2+0.020);
  });
  /* 顶部喷筒：底座法兰、筒身、颜色识别环、钢圈筒口 */
  cyl(g,0.094,0.034,M.plastic,0,base+bodyH+0.024,0.01,0,0,0,32);
  cyl(g,0.069,0.195,M.plastic2,0,base+bodyH+0.128,0.01,0,0,0,32);
  cyl(g,0.072,0.048,new THREE.MeshStandardMaterial({
    color:col[1],roughness:0.42,metalness:0.08}),0,0.425,0.01,0,0,0,32);
  put(g,new THREE.TorusGeometry(0.066,0.009,10,36),M.steel,0,0.486,0.01,Math.PI/2,0,0);
  cyl(g,0.056,0.012,M.hole,0,mouthY,0.01,0,0,0,28);
  for(var i=0;i<6;i++){                                               /* 法兰螺栓 */
    var a=i*Math.PI/3+0.25;
    cyl(g,0.007,0.010,M.steel,Math.cos(a)*0.080,base+bodyH+0.044,
        0.01+Math.sin(a)*0.080,0,0,0,6);
  }
  /* 后提手 */
  [-1,1].forEach(function(s){
    tube(g,V(s*0.11,base+bodyH+0.012,-0.115),V(s*0.11,base+bodyH+0.078,-0.115),
         0.008,M.blackMetal,8);
  });
  tube(g,V(-0.11,base+bodyH+0.078,-0.115),V(0.11,base+bodyH+0.078,-0.115),
       0.010,M.plastic,10);
  /* 前控制面板 */
  rbox(g,0.185,0.095,0.014,0.006,M.cabDark,0.015,0.155,D/2+0.014);
  var disp=box(g,0.082,0.037,0.008,
    new THREE.MeshStandardMaterial({color:0x0d2c4a,emissive:0x1d6fd1,
      emissiveIntensity:0.9,roughness:0.3}),-0.018,0.180,D/2+0.024);
  disp.castShadow=false;
  cyl(g,0.017,0.018,M.orange,0.075,0.168,D/2+0.024,Math.PI/2,0,0,14);
  for(var k=0;k<3;k++)
    cyl(g,0.0085,0.010,M.plastic2,-0.045+k*0.034,0.128,D/2+0.024,Math.PI/2,0,0,10);
  fxVents(g,W/2+0.002,0.225,-0.01,5,0.19);
  fxVents(g,-W/2-0.002,0.225,-0.01,5,0.19);
  fxCable(g,0.07,0.075,-D/2);
  var tick=null;
  if(on){
    var travel=Math.max(0.6,plumeH-mouthY);
    var cloud=cloudSprites(g,108,col[1]);
    cloud.forEach(function(q){                                        /* 烟团深浅略有变化 */
      q.s.material.color=new THREE.Color(col[1])
        .offsetHSL((q.s2-0.5)*0.018,(q.s3-0.5)*0.07,(q.s2-0.5)*0.09);
    });
    var pieces=[];
    if(paper!==false){
      var paperMats=[col[1],0xf2f0ea,
        new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.38).getHex()
      ].map(function(c){
        return new THREE.MeshStandardMaterial({color:c,roughness:0.42,
          metalness:0.18,side:THREE.DoubleSide});
      });
      var pieceGeo=new THREE.PlaneGeometry(0.038,0.021);
      pieces=fxSeeds(44);
      pieces.forEach(function(q,i){
        q.m=new THREE.Mesh(pieceGeo,paperMats[i%3]);
        q.m.castShadow=false; q.m.renderOrder=13; _ebMarkEffect(q.m); g.add(q.m);
      });
    }
    tick=fxTick(function(t){
      cloud.forEach(function(q){
        var p=(q.seed+t*0.24)%1;
        var spread=0.024+0.10*p+0.40*p*p;                             /* 下段成柱，顶部翻开 */
        var drift=0.20*p*p*Math.min(1.4,plumeH/4);
        q.s.position.set(
          drift+Math.cos(q.a)*q.r*spread+Math.sin(t*0.7+q.seed*22)*0.035*p,
          mouthY+travel*p,
          0.01+Math.sin(q.a)*q.r*spread*0.82);
        var sc=0.16+0.28*p+0.64*p*p;
        q.s.scale.set(sc,sc*1.16,1);
        q.s.material.opacity=0.66*Math.min(1,p*10+0.22)*(1-Math.pow(p,2.2)*0.80);
        q.s.material.rotation=q.a+t*0.35*(q.s2-0.5);
      });
      pieces.forEach(function(q){
        var p=(q.seed+t*0.20)%1;
        var rise=Math.sin(Math.min(1,p*1.15)*Math.PI*0.5);
        var fall=0.38*Math.max(0,p-0.72)/0.28;
        var spread=0.035+0.58*p*p;
        q.m.position.set(
          0.16*p*p+Math.cos(q.a)*q.r*spread+Math.sin(t*2.1+q.seed*44)*0.045*p,
          Math.max(0.04,mouthY+travel*0.92*rise-fall),
          0.01+Math.sin(q.a)*q.r*spread*0.82);
        q.m.rotation.set(t*(2.4+q.s2*5)+q.seed*20,t*(3.1+q.s3*6)+q.a,q.a+t*2.2);
      });
    });
  }
  dim(g,V(-W/2,0.02,0.46),V(W/2,0.02,0.46),"宽 36",0.11,V(0,0.10,0));
  if(on) dim(g,V(-0.82,0,0),V(-0.82,plumeH,0),"彩烟约"+plumeH+"m",0.14,
             V(0.11,0,0),V(-0.08,0,0));
  return {group:g,tick:tick,target:on?V(0.05,plumeH*0.50,0):V(0,0.25,0),
    dist:on?plumeH*1.68+1.8:1.9,
    name:"彩烟机"+(on?" · "+col[0]+"彩烟":""), dims:"机身约 36 × 32 × 49 cm",
    sub:"黑色彩烟机方盒带顶部单喷筒，筒身色环和彩烟同色，前面控制面板、后提手。开效果时彩色烟柱直冲上天、顶部翻开并带少量彩纸，没有光柱；开业、剪彩、启动仪式一排摆开。",
    specs:[["机身","约 36×32×49 cm（推算待确认）"],["喷筒","顶部单筒 Ø14 cm"],
      ["彩烟颜色",col[0]],["喷高","约 "+plumeH+" m（可调，推算待确认）"],
      ["效果","彩色烟雾 + 少量彩纸 · 可开关"]],
    note:"<b>待确认：</b>机身和喷高按常见舞台彩烟机推算；你们本地是单筒、多筒还是日景彩烟盒，告诉我对款。组件调用可换颜色和高度，也可只留彩烟不要彩纸。"};
}


/* ================================================================
   素材 10 · LED背架（专用，单独列项）
   按用户参考图结构：多组竖向梯形立架贴屏背面、上下两道水平
   横杆连通、每组底部水平底脚架向后伸出、屏底底梁。
   图里蓝黄绿红是示意图配色，实物整体黑色金属（用户纠正）。
   屏尺寸不大时用它，不用雷亚架；立架组数随屏宽增减。
   预览以屏背面朝前，方便看背架结构。
   ================================================================ */
function buildLedBackFrame(sizeKey){
  var g=new THREE.Group();
  var parts=(sizeKey||"4x2").split("x");
  var W=parseFloat(parts[0]), H=parseFloat(parts[1]);
  var groups=Math.round(W)+1;                       /* 3m四组 4m五组 5m六组 */
  var bottom=0.18, top=bottom+H;
  var black=new THREE.MeshStandardMaterial({color:0x23262a,metalness:0.65,roughness:0.42});
  var black2=new THREE.MeshStandardMaterial({color:0x2e3237,metalness:0.6,roughness:0.46});
  var cabGrey=new THREE.MeshStandardMaterial({color:0x8f959c,metalness:0.62,roughness:0.42});
  var cabMid=new THREE.MeshStandardMaterial({color:0x767c84,metalness:0.6,roughness:0.46});
  var cabDark2=new THREE.MeshStandardMaterial({color:0x5f656d,metalness:0.55,roughness:0.5});

  /* 屏体：正面暗面（朝后）+ 500×500 灰色箱体背面格 */
  box(g,W,H,0.018,new THREE.MeshStandardMaterial({color:0x14171c,roughness:0.55,metalness:0.2}),
    0,bottom+H/2,-0.045);
  var cols=Math.round(W/0.5), rows=Math.round(H/0.5);
  for(var i=0;i<cols;i++) for(var j=0;j<rows;j++){
    var cx=-W/2+0.25+i*0.5, cy=bottom+0.25+j*0.5;
    box(g,0.492,0.492,0.075,cabGrey,cx,cy,0);
    box(g,0.365,0.365,0.018,cabMid,cx,cy,0.044);
    box(g,0.155,0.215,0.028,cabDark2,cx,cy-0.02,0.060);          /* 电源盒 */
    tube(g,V(cx-0.075,cy+0.175,0.068),V(cx+0.075,cy+0.175,0.068),0.009,cabDark2,8); /* 箱体提手 */
    [-1,1].forEach(function(s){
      tube(g,V(cx+s*0.075,cy+0.175,0.045),V(cx+s*0.075,cy+0.175,0.068),0.006,cabDark2,6);
      cyl(g,0.013,0.018,black2,cx+s*0.20,cy-0.19,0.048,Math.PI/2,0,0,10); /* 锁扣 */
    });
  }

  /* 屏体底部底梁（黑色） */
  box(g,W+0.08,0.095,0.11,black,0,0.125,0.06);
  box(g,W+0.08,0.022,0.15,black2,0,0.182,0.06);

  var frameZ=0.155, footEnd=0.92;
  for(var k=0;k<groups;k++){
    var x=-W/2+k*(W/(groups-1));
    /* 竖向梯形立架：双竖杆 + 横档，贴在屏背面 */
    [-1,1].forEach(function(s){
      squareBar(g,V(x+s*0.09,0.06,frameZ),V(x+s*0.09,top-0.03,frameZ),0.033,black);
      box(g,0.045,0.035,0.045,black2,x+s*0.09,top-0.015,frameZ);  /* 杆顶帽 */
    });
    for(var y=0.34;y<top-0.10;y+=0.38){
      squareBar(g,V(x-0.09,y,frameZ),V(x+0.09,y,frameZ),0.026,black2);
    }
    for(var c=0;c<rows;c++){                                       /* 与箱体的连接抱箍 */
      box(g,0.07,0.055,0.11,black2,x,bottom+0.25+c*0.5,0.10);
    }
    /* 底部水平底脚架：双轨向后伸出 + 横档 */
    [-1,1].forEach(function(s){
      squareBar(g,V(x+s*0.09,0.045,0.02),V(x+s*0.09,0.045,footEnd),0.033,black);
      box(g,0.05,0.04,0.05,black2,x+s*0.09,0.045,footEnd+0.012);
    });
    [0.18,0.48,0.78].forEach(function(z){
      squareBar(g,V(x-0.09,0.045,z),V(x+0.09,0.045,z),0.026,black2);
    });
    cyl(g,0.011,0.09,M.steel,x,0.055,0.06,0,0,0,10);               /* 底梁调节丝杆 */
    cyl(g,0.045,0.012,black,x,0.008,0.06,0,0,0,16);
    cyl(g,0.011,0.07,M.steel,x,0.04,footEnd-0.04,0,0,0,10);        /* 底脚调节脚 */
    cyl(g,0.042,0.012,black,x,0.008,footEnd-0.04,0,0,0,16);
  }

  /* 上下两道水平横杆，连通各组立架（黑色） */
  [bottom+H*0.24,bottom+H*0.83].forEach(function(y){
    squareBar(g,V(-W/2-0.10,y,frameZ+0.045),V(W/2+0.10,y,frameZ+0.045),0.034,black);
    for(var k2=0;k2<groups;k2++){
      var x2=-W/2+k2*(W/(groups-1));
      box(g,0.075,0.075,0.075,black2,x2,y,frameZ+0.035);           /* 横杆扣件 */
    }
  });

  dim(g,V(-W/2,0.02,1.38),V(W/2,0.02,1.38),"屏宽 "+W.toFixed(1)+" m",0.16,V(0,0.13,0));
  dim(g,V(-W/2,top+0.28,frameZ),V(-W/2+W/(groups-1),top+0.28,frameZ),
      "立架间距 1.0 m",0.15,V(0,0.12,0));
  dim(g,V(W/2+0.42,0.02,0.02),V(W/2+0.42,0.02,footEnd),"底脚约0.9",0.14,V(0,0.11,0));
  return {group:g,target:V(0,bottom+H/2,0.25),dist:W<=3?5.9:W<=4?6.9:8.2,
    name:"LED背架 · 黑色专用背架", dims:"屏 "+W.toFixed(1)+" × "+H.toFixed(1)+" m · 立架 "+groups+" 组",
    sub:"LED 专用背架（背面视角）："+groups+" 组黑色竖向梯形立架贴在屏背面，上下两道水平横杆连通，每组底部底脚架向后伸出，屏底一道底梁，500×500 灰色箱体背面。屏尺寸不大时用它，不用雷亚架；屏越宽立架组数越多。",
    specs:[["屏体",W.toFixed(1)+"×"+H.toFixed(1)+" m · 500×500 箱体"],["立架",groups+" 组梯形立架"],
      ["立架间距","1.0 m（推算待确认）"],["横杆","上下两道连通"],["底脚","向后伸出约 0.9 m（推算待确认）"],
      ["底梁","屏底整道底梁"],["颜色","整体黑色金属"]],
    note:"<b>按图建的：</b>图里蓝黄绿红是示意图配色，实物整体黑色。立架间距和底脚长度是推算的，本地背架实际间距、带不带斜撑，告诉我再对。"};
}


/* 舞台副屏组合（用户补充）：1m宽×4m高竖屏放在舞台上，
   配黑色小 LED 背架，用雷亚架不合适。正面拼接线细淡、无文字。 */
function buildLedSideScreen(theme){
  theme=ledThemeKey(theme);
  var g=new THREE.Group();
  var black=new THREE.MeshStandardMaterial({color:0x23262a,metalness:0.65,roughness:0.42});
  var black2=new THREE.MeshStandardMaterial({color:0x2e3237,metalness:0.6,roughness:0.46});
  var cabGrey=new THREE.MeshStandardMaterial({color:0x8f959c,metalness:0.62,roughness:0.42});
  var cabMid=new THREE.MeshStandardMaterial({color:0x767c84,metalness:0.6,roughness:0.46});
  var cabDark2=new THREE.MeshStandardMaterial({color:0x5f656d,metalness:0.55,roughness:0.5});
  var stageH=0.70, W=1.0, H=4.0, bottom=stageH+0.08, top=bottom+H;

  /* 一小段舞台台体托底（70cm 示意，本地另有 40cm） */
  stageBox(g,3.0,stageH,2.4,stageMat("red"),0,stageH/2,-0.10);

  /* 竖屏正面：按色系填充绚丽背景（无贴图默认红金），2列×8行细淡拼接线、无文字 */
  var faceTex=ledThemeTex(W,H,theme);
  box(g,W+0.03,H+0.03,0.05,black,0,bottom+H/2,-0.01);
  var face=put(g,new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:faceTex,toneMapped:false}),
    0,bottom+H/2,0.018);
  face.castShadow=false;
  /* 背面 2列×8行灰色箱体 */
  for(var i=0;i<2;i++) for(var j=0;j<8;j++){
    var cx=-0.25+i*0.5, cy=bottom+0.25+j*0.5;
    box(g,0.492,0.492,0.07,cabGrey,cx,cy,-0.055);
    box(g,0.365,0.365,0.018,cabMid,cx,cy,-0.098);
    box(g,0.155,0.215,0.028,cabDark2,cx,cy-0.02,-0.115);
  }

  /* 黑色小背架：2 组竖梯立架 + 三道横杆 + 底脚架 + 底梁 */
  box(g,W+0.08,0.085,0.11,black,0,stageH+0.045,-0.08);             /* 底梁 */
  var frameZ=-0.21, footEnd=-1.05;
  [-0.36,0.36].forEach(function(x){
    [-1,1].forEach(function(s){
      squareBar(g,V(x+s*0.085,stageH+0.05,frameZ),V(x+s*0.085,top-0.04,frameZ),0.032,black);
      squareBar(g,V(x+s*0.085,stageH+0.04,-0.04),V(x+s*0.085,stageH+0.04,footEnd),0.032,black);
      box(g,0.05,0.04,0.05,black2,x+s*0.085,stageH+0.04,footEnd-0.012);
    });
    for(var y=stageH+0.38;y<top-0.10;y+=0.42)
      squareBar(g,V(x-0.085,y,frameZ),V(x+0.085,y,frameZ),0.025,black2);
    [-0.25,-0.58,-0.90].forEach(function(z)
      { squareBar(g,V(x-0.085,stageH+0.04,z),V(x+0.085,stageH+0.04,z),0.025,black2); });
    for(var c=0;c<8;c++) box(g,0.07,0.055,0.11,black2,x,bottom+0.25+c*0.5,-0.16);
    sandbag(g,x,stageH+0.10,-0.82,x>0?0.08:-0.06);                 /* 底脚配重沙袋 */
  });
  [bottom+H*0.18,bottom+H*0.52,bottom+H*0.86].forEach(function(y){
    squareBar(g,V(-0.52,y,frameZ-0.045),V(0.52,y,frameZ-0.045),0.033,black);
    [-0.36,0.36].forEach(function(x){ box(g,0.075,0.075,0.075,black2,x,y,frameZ-0.035); });
  });

  g.rotation.y=-0.20;   /* 斜着摆：正面竖屏和后面背架底脚都看得到 */
  var wrap=new THREE.Group(); wrap.add(g);
  dim(g,V(-W/2,stageH+0.02,0.62),V(W/2,stageH+0.02,0.62),"屏宽 1.0 m",0.17,V(0,0.13,0));
  dim(g,V(-0.95,bottom,0.10),V(-0.95,top,0.10),"屏高 4.0 m",0.17,V(0.12,0,0),V(-0.08,0,0));
  dim(g,V(1.78,0,0.4),V(1.78,stageH,0.4),"舞台高70",0.15,V(0.11,0,0),V(0.07,0,0));
  return {group:wrap,target:V(0,2.35,0),dist:9.0,
    name:"舞台副屏 · 1×4m竖屏+小背架", dims:"竖屏 1.0 × 4.0 m · 立在舞台上 · "+ledThemeName(theme)+'背景',
    sub:"舞台上面的 LED 副屏：1 米宽 4 米高竖屏，500×500 箱体 2 列×8 行、拼接线细淡，后面 2 组黑色小 LED 背架加横杆底脚和配重沙袋，整组立在舞台台面上。这种副屏用小背架，不用雷亚架。",
    specs:[["副屏","1.0×4.0 m 竖屏"],["箱体","500×500 · 2列×8行"],["背架","黑色小背架 2 组"],
      ["立架间距","约 0.72 m（推算待确认）"],["底脚","向后约 1.0 m + 沙袋（推算待确认）"],
      ["舞台","70 cm 示意（本地 40/70 两种）"],["屏面背景",ledThemeName(theme)+"（七套可换 · 无贴图默认红金）"]],
    note:"<b>用法：</b>副屏立舞台两侧或后排，小背架底脚压沙袋防倾；4 米高户外再加缆风绳。立架间距和底脚长度是推算的，本地小背架实际尺寸告诉我再对。"};
}

/* ================================================================
   共享组件实现（场景请走文件末尾的 EB 调用层）
   以后同尺寸直接调用 comp* 函数拼场景，不再搬零件代码：
   compTrussRun 桁架长段 / compGantry 龙门架 / compStageGroup 舞台 /
   compLedScreen LED屏 / compLedBackFrame 黑色背架 / compLayher 雷亚架 /
   compBeamFixture 光束灯 / compParFixture 帕灯 / 音响组件 / compBanner 桁架喷绘
   命名中文+规格在各组件预览里，参数：尺寸 / 数量 / 颜色。
   ================================================================ */
/* 灯光默认暖白光（定版） */
if(!BEAM_COLORS.warmwhite) BEAM_COLORS.warmwhite=["暖白",0xffe2b8];
if(!PAR_COLORS.warmwhite) PAR_COLORS.warmwhite=["暖白",0xffe2b8];
function compTrussRun(len,type){
  var g=new THREE.Group();
  var section=type==="iron"?IRON_SECTION:ALU_SECTION;
  var n=Math.max(1,Math.ceil(len/3)), seg=len/n;
  for(var i=0;i<n;i++){
    var s=trussSegment(seg,section,type,true);
    s.position.x=-len/2+seg*(i+0.5); g.add(s);
  }
  return g;
}
function compTrussVertical(len,type){
  var g=compTrussRun(len,type); g.rotation.z=Math.PI/2;
  var w=new THREE.Group(); w.add(g); return w;
}
function compGantry(span,H){
  var g=new THREE.Group();
  var beamY=H-0.55;
  [-1,1].forEach(function(s){
    var x=s*span/2;
    var b=aluBase(); b.position.x=x; g.add(b);
    var h=aluHinge(); h.position.set(x,0.13,0); g.add(h);
    var colH=H-0.97;
    var col=compTrussVertical(colH,"alu");
    col.position.set(x,0.97+colH/2,0); g.add(col);
    var sl=aluSleeve(); sl.position.set(x,beamY-0.30,0);
    if(s>0) sl.rotation.y=Math.PI;
    g.add(sl);
    var tb=aluTopBar(); tb.position.set(x,H,0);
    if(s>0) tb.rotation.y=Math.PI;
    g.add(tb);
    var ho=chainHoist(0.34); ho.position.set(x-s*0.62,H+0.16,0); g.add(ho);
    /* 7m 高档斜支撑跟着放大（接柱点抬到 3.1m、支撑脚往外放），
       6m 及以下原尺寸不变 */
    var supK=H>6?1.4:1, supY=H>6?3.1:Math.min(2.3,H*0.46);
    var footZ=1.58*supK, footX=1.42*supK;
    [-1,1].forEach(function(dz){
      box(g,0.06,0.06,footZ-0.23,M.iron,x,0.09,dz*(footZ+0.46)/2);
      tube(g,V(x,0.13,dz*footZ),V(x,supY,dz*0.21),0.024,M.alu,14);
      box(g,0.17,0.018,0.17,M.blackMetal,x,0.012,dz*(footZ+0.04));
    });
    box(g,footX-0.27,0.06,0.06,M.iron,x+s*(footX+0.42)/2,0.09,0);
    tube(g,V(x+s*footX,0.13,0),V(x+s*0.21,supY,0),0.024,M.alu,14);
    box(g,0.17,0.018,0.17,M.blackMetal,x+s*(footX+0.04),0.012,0);
    sandbag(g,x-s*0.18,0.20,0.32,s*0.1);
    sandbag(g,x+s*0.10,0.20,-0.34,-s*0.08);
  });
  var beam=compTrussRun(span-0.56,"alu"); beam.position.y=beamY; g.add(beam);
  g.userData.beamY=beamY; g.userData.span=span; g.userData.H=H;
  return g;
}
function compStageGroup(W,D,H,colorKey,rampPos,stepsPos){
  var g=new THREE.Group(), mat=stageMat(colorKey||"red");
  stageBox(g,W,H,D,mat,0,H/2,0);
  function place(part,pos,frontX,sideZ){
    if(pos==="front") part.position.set(frontX,0,D/2);
    else if(pos==="left"){ part.position.set(-W/2,0,sideZ); part.rotation.y=-Math.PI/2; }
    else { part.position.set(W/2,0,sideZ); part.rotation.y=Math.PI/2; }
    g.add(part);
  }
  if(rampPos&&rampPos!=="none"){
    var rr=rampForStage(W,H,mat,rampPos,stepsPos);
    place(rr.part,rampPos==="frontSteps"?"front":rampPos,rr.frontX,rampPos===stepsPos&&rampPos!=="front"?-D/2+0.85:D/2-0.85);
    if(rampPos==="frontSteps") frontSideSteps(g,W,D,H,mat);
  }
  if(stepsPos&&stepsPos!=="none"&&rampPos!=="frontSteps")
    place(makeSteps(H,mat),stepsPos,W/2-0.85,D/2-0.85);
  return g;
}
function compLedFaceTex(W,H,theme){
  return ledThemeTex(W,H,theme);   /* 七套绚丽背景见文件头 LED_THEMES，无贴图默认红金 */
}
function compLedBackTex(W,H){
  return makeTex(Math.round(W*128),Math.round(H*128),function(c,w,h){
    c.fillStyle="#7d838b"; c.fillRect(0,0,w,h);
    var cols=Math.round(W*2), rows=Math.round(H*2), cw=w/cols, ch=h/rows;
    for(var i=0;i<cols;i++) for(var j=0;j<rows;j++){
      var x=i*cw,y=j*ch;
      c.fillStyle=(i+j)%2?"#9298a0":"#8b9199"; c.fillRect(x+1,y+1,cw-2,ch-2);
      c.strokeStyle="rgba(30,34,40,0.45)"; c.lineWidth=2; c.strokeRect(x+1,y+1,cw-2,ch-2);
      c.fillStyle="#767c84"; c.fillRect(x+cw*0.14,y+ch*0.14,cw*0.72,ch*0.72);
      c.fillStyle="#5f656d"; c.fillRect(x+cw*0.35,y+ch*0.32,cw*0.30,ch*0.40);
      c.strokeStyle="#565c64"; c.lineWidth=4;
      c.beginPath(); c.moveTo(x+cw*0.34,y+ch*0.16); c.lineTo(x+cw*0.66,y+ch*0.16); c.stroke();
    }
  });
}
function compLedScreen(W,H,bottom,opts){
  opts=opts||{};
  var g=new THREE.Group();
  box(g,W+0.03,H+0.03,0.07,M.cabDark,0,bottom+H/2,-0.02);
  /* 优先级：texture 指定图 > color 纯色块 > theme 色系绚丽背景（默认红金）。
     LED 是自发光屏，toneMapped:false 让画面颜色亮而准、不被色调映射压灰 */
  var faceMat=opts.texture ? new THREE.MeshBasicMaterial({map:opts.texture,toneMapped:false})
    : (opts.color!==undefined&&opts.color!==null)
      ? new THREE.MeshBasicMaterial({color:opts.color,toneMapped:false})
      : new THREE.MeshBasicMaterial({map:compLedFaceTex(W,H,opts.theme),toneMapped:false});
  var face=put(g,new THREE.PlaneGeometry(W,H),faceMat,0,bottom+H/2,0.018);
  face.castShadow=false;
  put(g,new THREE.PlaneGeometry(W,H),
    new THREE.MeshStandardMaterial({map:compLedBackTex(W,H),roughness:0.55,metalness:0.45}),
    0,bottom+H/2,-0.058,0,Math.PI,0);
  return g;
}
function compLedBackFrame(W,H,bottom,ground,groups){
  var g=new THREE.Group();
  var black=new THREE.MeshStandardMaterial({color:0x23262a,metalness:0.65,roughness:0.42});
  var black2=new THREE.MeshStandardMaterial({color:0x2e3237,metalness:0.6,roughness:0.46});
  groups=groups||Math.max(2,Math.round(W)+1);
  var top=bottom+H, frameZ=-0.20, footEnd=-1.02;
  box(g,W+0.08,0.09,0.11,black,0,bottom-0.055,-0.08);
  for(var k=0;k<groups;k++){
    var x=groups===1?0:-W/2+k*(W/(groups-1));
    if(W<=1.2) x=(k-(groups-1)/2)*0.72;
    [-1,1].forEach(function(s){
      squareBar(g,V(x+s*0.085,ground+0.05,frameZ),V(x+s*0.085,top-0.04,frameZ),0.032,black);
      squareBar(g,V(x+s*0.085,ground+0.045,-0.03),V(x+s*0.085,ground+0.045,footEnd),0.032,black);
    });
    for(var y=ground+0.40;y<top-0.10;y+=0.42)
      squareBar(g,V(x-0.085,y,frameZ),V(x+0.085,y,frameZ),0.025,black2);
    [-0.28,-0.62,-0.92].forEach(function(z){
      squareBar(g,V(x-0.085,ground+0.045,z),V(x+0.085,ground+0.045,z),0.025,black2);
    });
    for(var c=0;c<Math.round(H*2);c++)
      box(g,0.07,0.055,0.11,black2,x,bottom+0.25+c*0.5,-0.15);
    sandbag(g,x,ground+0.10,-0.84,(k%2?0.07:-0.05));
  }
  [bottom+H*0.22,bottom+H*0.55,bottom+H*0.86].forEach(function(y){
    squareBar(g,V(-W/2-0.08,y,frameZ-0.045),V(W/2+0.08,y,frameZ-0.045),0.033,black);
  });
  return g;
}
function compLayher(bays,levels,depth,totalH){
  /* 每跨 2m、每层 2m；totalH 传总高时顶层按余数收
     （背景架 5m 高 = 2+2+1m 顶层），偶数高与原 levels 拼法完全一致 */
  var g=new THREE.Group();
  var W=bays*2,H=totalH||levels*2,X=[],segs=[];
  for(var i=0;i<=bays;i++) X.push(-W/2+i*2);
  for(var y0=0;y0<H-0.001;y0+=2) segs.push([y0,Math.min(y0+2,H)]);
  X.forEach(function(x){ layherStandard(g,x,0,H); layherStandard(g,x,-depth,H); });
  var ys=[];
  segs.forEach(function(sg){ ys.push(sg[0]+0.25); ys.push(sg[1]-0.25); });
  ys.forEach(function(y){
    for(var i2=0;i2<bays;i2++){
      layherLedger(g,V(X[i2],y,0),V(X[i2+1],y,0));
      layherLedger(g,V(X[i2],y,-depth),V(X[i2+1],y,-depth));
    }
    X.forEach(function(x){ layherLedger(g,V(x,y,-depth),V(x,y,0)); });
  });
  for(var b=0;b<bays;b++) for(var l2=0;l2<segs.length;l2++){
    if((b+l2)%2===0) layherDiagonal(g,V(X[b],segs[l2][0]+0.25,-depth),V(X[b+1],segs[l2][1]-0.25,-depth));
    else layherDiagonal(g,V(X[b+1],segs[l2][0]+0.25,-depth),V(X[b],segs[l2][1]-0.25,-depth));
  }
  [-W/2,W/2].forEach(function(x){
    for(var l3=0;l3<segs.length;l3++)
      layherDiagonal(g,V(x,segs[l3][0]+0.25,-depth),V(x,segs[l3][1]-0.25,0));
  });
  X.forEach(function(x,k){
    layherDiagonal(g,V(x,H-0.75,-depth),V(x,0.18,-depth-1.9));
    tube(g,V(x,0.25,-depth),V(x,0.25,-depth-1.9),0.024,M.galv,12);
    layherBase(g,x,-depth-1.9);
    sandbag(g,x+0.05,0.10,-depth-1.62,k%2?0.1:-0.07);
  });
  g.userData.bays=bays; g.userData.W=W; g.userData.H=H; g.userData.depth=depth;
  return g;
}
function compBeamFixture(colorKey,beamLen,tilt,pan){
  var g=new THREE.Group();
  var col=BEAM_COLORS[colorKey]||BEAM_COLORS.warmwhite;
  rbox(g,0.37,0.12,0.28,0.02,M.plastic,0,0.06,0);
  var yoke=new THREE.Group(); yoke.rotation.y=pan||0; g.add(yoke);  /* 支架水平转动随光束，底座不动 */
  cyl(yoke,0.115,0.035,M.plastic2,0,0.135,0,0,0,0,24);
  [-1,1].forEach(function(s){
    var arm=rbox(yoke,0.055,0.34,0.11,0.02,M.plastic,s*0.16,0.29,0);
    arm.rotation.z=-s*0.05;
    cyl(yoke,0.055,0.06,M.plastic2,s*0.16,0.44,0,0,0,Math.PI/2,20);
  });
  var head=new THREE.Group(); head.position.y=0.44; head.rotation.x=tilt; yoke.add(head);
  put(head,new THREE.CylinderGeometry(0.125,0.108,0.34,30),M.plastic,0,0,-0.01,Math.PI/2,0,0);
  cyl(head,0.13,0.035,M.blackMetal,0,0,0.165,Math.PI/2,0,0,30);
  var lens=put(head,new THREE.SphereGeometry(0.10,28,16),
    new THREE.MeshBasicMaterial({toneMapped:false,
      color:new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.45)}),0,0,0.16);
  lens.scale.z=0.4; lens.castShadow=false;
  _ebEffectMaterial(lens,new THREE.MeshStandardMaterial({color:0x2c4a63,
    metalness:0.1,roughness:0.12}));
  lightCone(head,0.19,beamLen||5.7,0.30,col[1],0.16);   /* 5.7m 渐隐光束 */
  var gl=glowSprite(col[1],0.42); gl.material.toneMapped=false; gl.position.z=0.22; head.add(gl);
  return g;
}
var _parLedTex={};
function parLedTex(colorKey){   /* 灯珠面一张贴图，24 台帕灯也不卡 */
  if(_parLedTex[colorKey]) return _parLedTex[colorKey];
  var col=PAR_COLORS[colorKey]||PAR_COLORS.warmwhite;
  var css="#"+new THREE.Color(col[1]).getHexString();
  _parLedTex[colorKey]=makeTex(160,160,function(c,w,h){
    c.fillStyle="#101114"; c.beginPath(); c.arc(80,80,80,0,7); c.fill();
    function led(x,y){
      var rg=c.createRadialGradient(x,y,1,x,y,11);
      rg.addColorStop(0,"#ffffff"); rg.addColorStop(0.45,css); rg.addColorStop(1,"rgba(0,0,0,0)");
      c.fillStyle=rg; c.beginPath(); c.arc(x,y,11,0,7); c.fill();
    }
    for(var i=0;i<6;i++){ var a=i*Math.PI/3+0.26; led(80+Math.cos(a)*30,80+Math.sin(a)*30); }
    for(var j=0;j<12;j++){ var a2=j*Math.PI/6; led(80+Math.cos(a2)*60,80+Math.sin(a2)*60); }
  });
  return _parLedTex[colorKey];
}
var _parLedOffTex=null;
function parLedOffTex(){   /* 全局效果关闭时：灯珠未点亮的灰色反光杯面 */
  if(_parLedOffTex) return _parLedOffTex;
  _parLedOffTex=makeTex(160,160,function(c,w,h){
    c.fillStyle="#101114"; c.beginPath(); c.arc(80,80,80,0,7); c.fill();
    function led(x,y){
      c.fillStyle="#3a3f46"; c.beginPath(); c.arc(x,y,10,0,7); c.fill();
      c.fillStyle="#79828d"; c.beginPath(); c.arc(x-2,y-2,5.5,0,7); c.fill();
      c.fillStyle="#22262c"; c.beginPath(); c.arc(x+1.5,y+1.5,3.2,0,7); c.fill();
    }
    for(var i=0;i<6;i++){ var a=i*Math.PI/3+0.26; led(80+Math.cos(a)*30,80+Math.sin(a)*30); }
    for(var j=0;j<12;j++){ var a2=j*Math.PI/6; led(80+Math.cos(a2)*60,80+Math.sin(a2)*60); }
  });
  return _parLedOffTex;
}
function compParFixture(colorKey,tilt){
  var g=new THREE.Group();
  var col=PAR_COLORS[colorKey]||PAR_COLORS.white;
  put(g,new THREE.TorusGeometry(0.043,0.012,8,20),M.blackMetal,0,0.30,0,0,Math.PI/2,0); /* 灯钩 */
  box(g,0.05,0.09,0.05,M.blackMetal,0,0.22,0);
  [-1,1].forEach(function(s){ box(g,0.008,0.24,0.04,M.blackMetal,s*0.155,0.08,0); });
  var can=new THREE.Group(); can.rotation.x=tilt===undefined?0.14:tilt; g.add(can);  /* 本地灯头朝 +Z 下俯，摆位时转朝舞台 */
  cyl(can,0.135,0.20,M.plastic,0,0,-0.01,Math.PI/2,0,0,32);
  cyl(can,0.142,0.018,M.blackMetal,0,0,0.095,Math.PI/2,0,0,32);
  var face=put(can,new THREE.CircleGeometry(0.122,28),
    new THREE.MeshBasicMaterial({map:parLedTex(colorKey),toneMapped:false}),0,0,0.106);
  face.castShadow=false;
  _ebEffectMaterial(face,new THREE.MeshStandardMaterial({
    map:parLedOffTex(),roughness:0.38,metalness:0.15}));
  var gl=glowSprite(col[1],0.52); gl.material.opacity=0.75; gl.material.toneMapped=false;
  gl.position.z=0.16; can.add(gl);                              /* 只亮灯珠，无光束 */
  return g;
}
function compLineGround(){ return lineGroundStack(); }
function compLineFlown(topY){
  var g=new THREE.Group();
  box(g,0.72,0.05,0.56,M.blackMetal,0,topY,0);
  tube(g,V(0,topY+0.03,-0.05),V(0,topY+0.42,-0.05),0.007,M.steel,8);
  var p=V(0,topY-0.04,0.28);
  [2,8,16,26].forEach(function(deg){
    var a=deg*DEG, holder=new THREE.Group();
    holder.position.copy(p); holder.rotation.x=a; g.add(holder);
    var cab=speakerCabinet(0.78,0.32,0.46,"line",{rigging:true,back:0.92});
    cab.position.set(0,-0.16,-0.23); holder.add(cab);
    p=p.clone().add(V(0,-0.334*Math.cos(a),-0.334*Math.sin(a)));
  });
  return g;
}
function compFullRange(){
  var g=new THREE.Group();
  [[-0.17,0.15],[0.17,0.15],[-0.14,-0.15],[0.14,-0.15]].forEach(function(q){
    cyl(g,0.023,0.018,M.rubber,q[0],0.009,q[1],0,0,0,12);
  });
  var cab=speakerCabinet(0.46,0.70,0.42,"full",{back:0.78,handleY:0.08});
  cab.position.y=0.368; g.add(cab);
  return g;
}
function compMonitor(){
  var g=new THREE.Group();
  var shape=new THREE.Shape();
  shape.moveTo(-0.23,0); shape.lineTo(0.25,0); shape.lineTo(0.25,0.055);
  shape.quadraticCurveTo(0.235,0.30,-0.06,0.375);
  shape.lineTo(-0.23,0.375); shape.closePath();
  var body=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:0.58,bevelEnabled:true,
    bevelThickness:0.01,bevelSize:0.01,bevelSegments:2,curveSegments:16}),M.cab);
  body.rotation.y=-Math.PI/2; body.position.x=0.29;
  body.castShadow=true; body.receiveShadow=true; g.add(body);
  var gr=put(g,new THREE.PlaneGeometry(0.54,0.40),
    new THREE.MeshStandardMaterial({map:grilleTexture("monitor"),roughness:0.62,metalness:0.45}),
    0,0.20,0.145);
  gr.rotation.x=-0.72; gr.castShadow=false;
  return g;
}
/* 喷绘画面替换位：后期把画面纹理赋给 BANNER_ARTWORK；为 null 时纯红色无字 */
var BANNER_ARTWORK=null;
function compBanner(W,H,opts){
  opts=opts||{};
  var g=new THREE.Group();
  /* 桁架规则（定版）：高、宽都在 4 米以内（2.5×3、3×4）中间不加
     桁架——只四周边框、两端各一根后斜撑，不要中立柱也不用那么多
     斜撑；更大的（3×5 起）适当加中立柱和斜撑，立柱间距不超 3 米，
     每根立柱一根后斜撑，数量随尺寸走。 */
  var small=W<=4&&H<=4;
  var braceZ=H>4?1.6:1.25;   /* 5m 高档后斜撑落地再往后放，4m 及以下原样 */
  var cols=small?2:Math.ceil(W/3)+1, xs=[];
  for(var i=0;i<cols;i++) xs.push(-W/2+i*(W/(cols-1)));
  xs.forEach(function(x,k){
    var col=compTrussVertical(H,"iron"); col.position.set(x,H/2,0); g.add(col);
    box(g,0.42,0.025,0.42,M.blackMetal,x,0.013,0);              /* 底座铁板 */
    tube(g,V(x,H*0.68,-0.08),V(x,0.06,-braceZ),0.021,M.iron,12);  /* 后斜支撑 */
    tube(g,V(x,0.10,-0.05),V(x,0.10,-braceZ),0.018,M.iron,10);
    box(g,0.30,0.02,0.30,M.blackMetal,x,0.012,-braceZ);
    sandbag(g,x+0.04,0.10,-braceZ+0.17,k%2?0.09:-0.06);
    sandbag(g,x-0.03,0.10,-0.28,k%2?-0.05:0.11);
  });
  [0.12,H-0.12].forEach(function(y){
    var run=compTrussRun(W,"iron"); run.position.y=y; g.add(run);
  });
  if(!small&&H>=3.5){ var mid=compTrussRun(W,"iron"); mid.position.y=H/2; mid.position.z=-0.02; g.add(mid); }
  var _art=opts.texture||BANNER_ARTWORK;
  var bannerMat=_art
    ? new THREE.MeshStandardMaterial({map:_art,roughness:0.88,metalness:0,side:THREE.DoubleSide})
    : new THREE.MeshStandardMaterial({color:(opts.color!==undefined&&opts.color!==null?opts.color:0x9d1219),
        roughness:0.88,metalness:0,side:THREE.DoubleSide});
  /* 喷绘满盖正面（作者 2026-12-18 新规矩）：画面尺寸=桁架外框尺寸
     （边柱中心距 W 再加两边各半截面 0.10，高 0 到 H），贴在正面
     弦杆外侧，正面看两边和上下都不露桁架。 */
  var banner=put(g,new THREE.PlaneGeometry(W+0.21,H+0.012,24,10),bannerMat,0,H/2+0.004,0.110);
  var bp=banner.geometry.attributes.position;
  for(var v=0;v<bp.count;v++){
    var bx=bp.getX(v), by=bp.getY(v);
    bp.setZ(v,Math.sin((bx/W+0.5)*Math.PI*7)*0.004*(0.4+0.6*Math.abs(by)/(H/2)));
  }
  banner.geometry.computeVertexNormals();
  /* 喷绘正面干净（作者纠正）：扎带只在画面背面绑弦杆，
     正面纯红、无钉子无扎带痕迹透出。 */
  var tieMat=new THREE.MeshStandardMaterial({color:0x2a2d31,roughness:0.8,metalness:0});
  for(var tx=-W/2+0.25;tx<W/2;tx+=0.5){
    box(g,0.018,0.09,0.018,tieMat,tx,H-0.10,0.0);
    box(g,0.018,0.09,0.018,tieMat,tx,0.10,0.0);
  }
  xs.forEach(function(x){
    for(var y=0.45;y<H-0.2;y+=0.55) box(g,0.07,0.018,0.018,tieMat,x,y,0.0);
  });
  g.userData.cols=cols; g.userData.small=small; g.userData.braces=cols;
  return g;
}

/* ---------- 常用组件预览 ---------- */
function buildCompGantry(span,H){
  var g=compGantry(span,H);
  dim(g,V(-span/2,0.02,2.3),V(span/2,0.02,2.3),"跨度 "+span+" m",0.24,V(0,0.18,0));
  dim(g,V(span/2+1.9,0,0),V(span/2+1.9,H,0),"高 "+H+" m",0.24,V(0.18,0,0),V(0.1,0,0));
  return {group:g,target:V(0,H*0.46,0),dist:Math.max(span*1.55+4,H*2.6),
    name:"龙门架 "+H+"×"+span+"m（高×跨度）· 400铝架", dims:"高 "+H+" m · 跨度 "+span+" m",
    sub:"常用尺寸龙门架组件：400 铝架立柱横梁、方套、反头、底座铁板、前后外侧斜支撑和沙袋，顶上横担葫芦。以后同尺寸直接调用。",
    specs:[["尺寸（高×跨度）",H+"×"+span+" m"],["横梁高","约 "+(H-0.55).toFixed(2)+" m（推算待确认）"],
      ["架体","400×400 铝架"],["配件","方套 反头 横担 葫芦"],["支撑","底座铁板 斜支撑 沙袋"]],
    note:"<b>组件调用：</b>EB.longMenJia({size:\"6x12\"})。常用七档（高×跨度）：3×6、4×8、4×10、5×10、4×12、5×12、6×12 米。"};
}
function buildCompLedMain(sizeKey,support,theme){
  theme=ledThemeKey(theme);
  var p=sizeKey.split("x"), W=parseFloat(p[0]), H=parseFloat(p[1]);
  var g=new THREE.Group(), bottom=0.18;
  if(support==="layher"){
    var frame=compLayher(Math.max(2,Math.round(W/2)),2,1.0);
    frame.position.z=-0.35; g.add(frame);
  }else g.add(compLedBackFrame(W,H,bottom,0));
  g.add(compLedScreen(W,H,bottom,{theme:theme}));
  dim(g,V(-W/2,0.02,0.85),V(W/2,0.02,0.85),"屏宽 "+W+" m",0.22,V(0,0.17,0));
  dim(g,V(-W/2-0.65,bottom,0.1),V(-W/2-0.65,bottom+H,0.1),"屏高 "+H+" m",0.22,V(0.16,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,bottom+H/2,-0.2),dist:W*1.65+3.4,
    name:"LED主屏 "+W+"×"+H+"m · "+(support==="layher"?"雷亚架":"黑色背架"),
    dims:"屏 "+W.toFixed(1)+" × "+H.toFixed(1)+" m · 500×500 箱体 · "+ledThemeName(theme)+'背景',
    sub:"常用 LED 主屏组件：500×500 箱体细淡拼接线，"+(support==="layher"
      ?"大屏用雷亚架通用框架支撑，后斜撑配重。":"默认配黑色专用 LED 背架，梯形立架加横杆底脚。")+"没指定图片时屏面按色系填充绚丽背景（现在是"+ledThemeName(theme)+"），七套可换、无文字，中间留光晕方便后期加标题。",
    specs:[["屏体",W+"×"+H+" m（常用尺寸待确认）"],["箱体","500×500 · "+(W*2)+"列×"+(H*2)+"行"],
      ["拼接线","细淡"],["支撑",support==="layher"?"雷亚架（大屏可选）":"黑色 LED 背架"],
      ["立架间距","约 1.0 m（推算待确认）"],["屏面背景",ledThemeName(theme)+"（七套可换 · 无贴图默认红金）"]],
    note:"<b>组件调用：</b>EB.ledZhuPing({w,h,theme:\""+theme+"\"})；传 texture 用指定图、传 color 用纯色块，都不传默认红金庆典。compLedScreen + compLedBackFrame / compLayher。尺寸不大用专用背架，大屏再切雷亚架。"};
}
function buildCompLayherThree(){
  var g=compLayher(3,2,1.0);
  dim(g,V(-3,0.02,0.8),V(3,0.02,0.8),"三跨 6.0 m",0.22,V(0,0.17,0));
  dim(g,V(-3.7,0,-1),V(-3.7,4,-1),"两层 4.0 m",0.22,V(0.16,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,1.9,-0.8),dist:11.5,
    name:"雷亚架组合 · 三跨两层", dims:"6.0 × 4.0 m · 通用框架",
    sub:"雷亚架三跨两层通用框架：2 米杆件、圆盘插销、背面斜拉、后斜撑配重。舞台后架、控台、看台、大屏支撑都能用，上面也能挂灯光、线阵音响，不是只做 LED 背架。",
    specs:[["跨度","2.0 m × 3 跨"],["层高","2.0 m × 2 层"],["进深","1.0 m + 后斜撑"],["钢管","Ø48 镀锌钢"],["用途","通用框架支撑"]],
    note:"<b>组件调用：</b>compLayher(跨数, 层数, 进深)，单跨看另一个选项。"};
}
function buildCompLayherBackdrop(key){
  /* 雷亚架背景架常用档（宽×高）：6×4 / 8×4 / 10×5 / 12×6 / 16×6。
     2m 一跨，5m 高为 2+2+1m 顶层；只留架体，屏/喷绘/灯光按场景另挂 */
  var p=String(key).split("x"), W=parseFloat(p[0]), H=parseFloat(p[1]);
  var g=compLayher(Math.round(W/2),Math.ceil(H/2),1.0,H);
  var layers=H%2===0?("2.0 m × "+(H/2)+" 层"):("2.0 m × "+Math.floor(H/2)+" 层 + 1.0 m 顶层");
  dim(g,V(-W/2,0.02,0.8),V(W/2,0.02,0.8),"宽 "+W+" m",0.24,V(0,0.18,0));
  dim(g,V(-W/2-0.7,0,-1),V(-W/2-0.7,H,-1),"高 "+H+" m",0.24,V(0.16,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,H*0.47,-0.8),dist:Math.max(W*1.18+3.2,H*2.55),
    name:"雷亚架背景架 "+W+"×"+H+"m（宽×高）", dims:"宽 "+W+" × 高 "+H+" m · "+Math.round(W/2)+" 跨",
    sub:"雷亚架背景架整组：2 米杆件一跨、圆盘插销、背面斜拉、每根立杆一根后斜撑落地加配重。舞台后架挂 LED 大屏、喷绘背景、灯光线阵都用它，贴舞台后沿摆；只留架体，画面和设备按场景另挂。点「背面」看支撑结构。",
    specs:[["尺寸（宽×高）",W+"×"+H+" m"],["跨度","2.0 m × "+Math.round(W/2)+" 跨"],
      ["层高",layers],["进深","1.0 m + 后斜撑"],["钢管","Ø48 镀锌钢"],
      ["立杆",(Math.round(W/2)+1)*2+" 根 · 后斜撑 "+(Math.round(W/2)+1)+" 根"]],
    note:"<b>组件调用：</b>EB.leiYaJia({size:\""+W+"x"+H+"\"})（宽x高）。常用五档：6×4、8×4、10×5、12×6、16×6 米。"};
}
function compLightingRig(span,H,beamColor,parColor,aimBack){
  /* 真实摆法密度（作者确认，对照网上舞台灯光常见口径）：
     横梁光束灯每 2 米 1 台、帕灯每米 2 台，均匀排布
     （定版高 7m 五档：12 米 6+24 台，14 米 7+28，16 米 8+32，
     18 米 9+36，20 米 10+40；作者 2026-12-18 定，10 米以内
     档位删除、高度统一 7 米、最大跨度 20 米）。
     光束发散编排不变：光束不是照明、给观众看光柱效果，
     一半冲天发散、一半陡下俯打向地面，不全部平行一个方向，
     也不平射观众眼睛，灯头随光束。6 台这类对称排不出正好
     一半的数量改相邻交替，保证冲天和打地各占一半。
     帕灯朝舞台打面光：架子本地 +Z 是观众面、舞台在 -Z，
     所以帕灯转 180° 灯头朝 -Z 并下俯约 30° 对着台上，
     不管光束朝哪边（aimBack）都一样；仍无光束、只亮灯珠。 */
  var g=compGantry(span,H), beamY=g.userData.beamY;
  var beamCount=Math.max(1,Math.round(span/2)), parCount=Math.round(span*2);
  var beamStep=span/beamCount, parStep=span/parCount;
  for(var i=0;i<beamCount;i++){
    var x=-span/2+beamStep/2+i*beamStep;
    var aim=beamAim(i,beamCount,beamCount%4===2?i%2===0:undefined);
    var f=compBeamFixture(beamColor,5.7,aim.tilt,aim.yaw*(aimBack?-1:1));
    f.position.set(x,beamY+0.20,0);
    f.rotation.y=aimBack?Math.PI:0;
    g.add(f);
  }
  for(var j=0;j<parCount;j++){
    var px=-span/2+parStep/2+j*parStep;
    var par=compParFixture(parColor,0.52);              /* 下俯约 30° 打面光 */
    par.rotation.y=Math.PI;                             /* 灯头转朝舞台（-Z） */
    par.position.set(px,beamY-0.47,0.17); g.add(par);   /* 挂横梁前下弦，观众面看是灯背 */
  }
  g.userData.beamCount=beamCount; g.userData.parCount=parCount;
  return g;
}
function buildCompLighting(sizeKey,beamColor,parColor){
  var p=sizeKey.split("-"), H=parseFloat(p[0]), span=parseFloat(p[1]);
  var g=compLightingRig(span,H,beamColor,parColor,false);
  dim(g,V(-span/2,0.02,2.9),V(span/2,0.02,2.9),"跨度 "+span+" m",0.24,V(0,0.18,0));
  dim(g,V(span/2+2.7,0,0),V(span/2+2.7,H,0),"高 "+H+" m",0.24,V(0.18,0,0),V(0.1,0,0));
  return {group:g,target:V(0,H*0.68,0.7),dist:span*1.55+6.5,
    name:"龙门架+灯光 "+H+"×"+span+"m（高×跨度）",
    dims:"高 "+H+" × 跨度 "+span+" m · 光束灯 "+g.userData.beamCount+" 台 · 帕灯 "+g.userData.parCount+" 台",
    sub:"真实摆法灯光组件：横梁光束灯每 2 米 1 台、帕灯每米 2 台均匀排布。光束不是照明、是给观众看光柱效果的：约一半冲天发散（中间陡、两边扇开），其余陡下俯打向地面、不平射观众眼睛，灯头朝向随光束；帕灯挂横梁灯头朝舞台下俯打面光、只亮灯珠无光束，所以从观众面看是灯背，点「背面」能看到灯珠。默认暖白光，颜色在下面调。",
    specs:[["尺寸（高×跨度）",H+"×"+span+" m"],
      ["光束灯",g.userData.beamCount+" 台 · 每2米1台 · "+(BEAM_COLORS[beamColor]||BEAM_COLORS.warmwhite)[0]],
      ["帕灯",g.userData.parCount+" 台 · 每米2台 · "+(PAR_COLORS[parColor]||PAR_COLORS.warmwhite)[0]+"灯珠"],
      ["光束方向","约一半冲天发散 · 其余陡下俯打地面"],
      ["帕灯摆法","挂横梁朝舞台打面光 · 无光束"],["架体","400×400 铝架"]],
    note:"<b>组件调用：</b>EB.longMenJiaDengGuang({size:\""+H+"x"+span+"\"})（高x跨度）。定版五档：高度统一 7 米，跨度 12、14、16、18、20 米；灯数按真实摆法密度自动排（光束灯每 2 米 1 台、帕灯每米 2 台），光束 5.7 米渐隐、越远越淡。"};
}
/* U 形灯光架+灯光（2026-12-18 作者同意入库，从「歌唱祖国」舞台
   场景 ge-chang-zu-guo-wu-tai-3d 抽出）：背面一根横梁连着左右
   两根纵梁，围舞台三面、开口朝观众（+Z）。默认就是那场推算
   尺寸：宽 15m（柱心距）、纵梁 8m、高 6m，400 铝架；w/h/d
   可调，灯数随尺寸自动排（背面光束灯约每 1.5 米 1 台、帕灯
   每 0.75 米 1 台）。灯光编排照场景：背面光束灯金黄/黄绿两组
   各自斜冲对面天空、在台上方交叉成网（不汇聚到一点），另
   4 台金黄陡打台面，暖白帕灯一排灯头朝观众只亮灯珠；纵梁
   暖白帕灯朝舞台 + 光束灯冲天；四根立柱紫粉帕灯竖排，前端
   立柱另加红光束向外发散。光束全是渐隐锥、跟全局效果开关。
   原点在占地中心地面（背面梁 z=-d/2、前端立柱 z=+d/2），
   lights:false 只留架体。 */
function compURig(o){
  o=_ebOpts(o,{w:15,h:6,d:8,beamColor:"gold",beamColor2:"green",
    parColor:"warmwhite",columnParColor:"purple",sideBeamColor:"red",lights:true});
  var g=new THREE.Group(), W=o.w,H=o.h,D=o.d;
  var X=W/2, back=-D/2, front=D/2, beamY=H-0.22;
  function add(obj,x,y,z,ry){
    obj.position.set(x,y,z); if(ry) obj.rotation.y=ry; g.add(obj); return obj;
  }
  [-1,1].forEach(function(s){
    [back,front].forEach(function(z){
      add(compTrussVertical(H,"alu"),s*X,H/2,z);
      add(aluBase(),s*X,0,z);
      add(aluCorner(),s*X,beamY-0.20,z);
      sandbag(g,s*X-s*0.35,0.075,z+0.42,0);
      sandbag(g,s*X+s*0.30,0.075,z-0.42,0);
    });
    add(compTrussRun(D,"alu"),s*X,beamY,0,Math.PI/2);   /* 左右纵梁 */
  });
  add(compTrussRun(W,"alu"),0,beamY,back);               /* 背面横梁 */
  g.userData.beamY=beamY; g.userData.w=W; g.userData.h=H; g.userData.d=D;
  g.userData.beamCount=0; g.userData.parCount=0;
  if(!o.lights) return g;
  var span=Math.max(W-1.5,W*0.7);
  var nBeam=Math.max(2,Math.round(W/1.5));
  for(var i=0;i<nBeam;i++){                              /* 背面光束交叉冲天 */
    var x=-span/2+i*span/(nBeam-1);
    add(compBeamFixture(i%2?o.beamColor2:o.beamColor,13,
      -0.46-(i%3)*0.05,(x<0?1:-1)*(0.78+(i%3)*0.09)),x,beamY+0.20,back);
  }
  [-0.4,-0.173,0.173,0.4].forEach(function(f){          /* 金黄光束陡打台面 */
    var bx=f*W;
    add(compBeamFixture(o.beamColor,7,0.68,-bx*0.07),bx,beamY+0.20,back+0.05);
  });
  var nPar=Math.max(2,Math.round(span/0.75)+1);
  for(var p=0;p<nPar;p++)                                /* 暖白帕灯一排朝观众 */
    add(compParFixture(o.parColor,0.12),
      -span/2+p*span/(nPar-1),beamY-0.42,back+0.30);
  var nSidePar=Math.max(2,Math.round(D/1.35));
  [-1,1].forEach(function(s){
    for(var k=0;k<nSidePar;k++)                          /* 纵梁帕灯朝舞台 */
      add(compParFixture(o.parColor,0.40),s*(X-0.30),beamY-0.42,
        back+0.9+k*(D-1.25)/(nSidePar-1),-s*Math.PI/2);
    [0.175,0.5,0.825].forEach(function(f,n){             /* 纵梁光束灯冲天 */
      add(compBeamFixture(n%2?o.beamColor:o.beamColor2,9,-0.62,-s*0.45),
        s*X,beamY+0.20,back+f*D);
    });
    for(var a=0;a<6;a++)                                 /* 前端立柱紫粉帕灯 */
      add(compParFixture(o.columnParColor,0.05),s*X,
        (H-0.65)-a*((H-0.65)-H*0.208)/5,front+0.36);
    for(var b=0;b<5;b++)                                 /* 后端立柱紫粉帕灯 */
      add(compParFixture(o.columnParColor,0.05),s*X,
        (H-0.70)-b*((H-0.70)-H*0.317)/4,back+0.36);
    [[0.867,-0.52],[0.683,-0.16],[0.5,0.14],[0.317,0.42]].forEach(function(q){
      add(compBeamFixture(o.sideBeamColor,9.5,q[1],s*1.12),
        s*(X+0.10),q[0]*H,front+0.10);                   /* 红光束向外发散 */
    });
  });
  g.userData.beamCount=nBeam+4+2*(3+4);
  g.userData.parCount=nPar+2*(nSidePar+6+5);
  return g;
}
function buildCompURig(){
  var g=compURig();
  dim(g,V(-7.5,0.02,5.6),V(7.5,0.02,5.6),"宽 15 m",0.26,V(0,0.18,0));
  dim(g,V(-9.1,0.02,-4),V(-9.1,0.02,4),"纵梁 8 m",0.26,V(0,0.18,0));
  dim(g,V(9.1,0,-4),V(9.1,6,-4),"高 6 m",0.26,V(0.18,0,0),V(0.1,0,0));
  return {group:g,target:V(0,3.1,0),dist:25,
    name:"U形灯光架+灯光 · 15×8×6m",
    dims:"宽 15 × 纵梁 8 × 高 6 m · 光束灯 "+g.userData.beamCount+" 台 · 帕灯 "+g.userData.parCount+" 台",
    sub:"「歌唱祖国」舞台那整套 U 形架：背面一根横梁连着左右两根纵梁围舞台三面、开口朝观众。背面光束灯金黄黄绿交叉冲天、4 台金黄陡打台面、暖白帕灯一排只亮灯珠；纵梁帕灯朝舞台、光束灯冲天；四根立柱紫粉帕灯竖排，前端立柱红光束向外发散。光束渐隐，效果开关一键只看架体。",
    specs:[["尺寸","宽 15 × 纵梁 8 × 高 6 m（按图推算）"],
      ["架体","400×400 铝架 · 转角方头 底座铁板 沙袋"],
      ["光束灯",g.userData.beamCount+" 台 · 背面交叉冲天 + 侧柱红光向外"],
      ["帕灯",g.userData.parCount+" 台 · 暖白 + 立柱紫粉 · 只亮灯珠"],
      ["参数","w / h / d 可调 · 灯数随尺寸自动排"]],
    note:"<b>组件调用：</b>EB.uXingDengGuangJia({w:15, h:6, d:8})，颜色可换（beamColor / beamColor2 / parColor / columnParColor / sideBeamColor），lights:false 只留架体。原点在占地中心，背面梁在 -Z。"};
}
/* 3m 灯光立柱+帕灯（2026-12-18 作者同意入库，同出「歌唱祖国」
   舞台：台面上夹在分屏之间的 4 根铝架立柱）：400 铝架立柱
   3m + 底座铁板，帕灯竖排 5 台挂柱正面、灯头朝观众（+Z）
   只亮灯珠无光束，颜色可调（那场内侧黄绿 green、外侧紫粉
   purple）。原点在柱底中心，放台面把组 y 设成台高。 */
function compParColumn(o){
  o=_ebOpts(o,{h:3,color:"purple",count:5,base:true});
  var g=new THREE.Group(), H=o.h;
  var col=compTrussVertical(H,"alu"); col.position.y=H/2; g.add(col);
  if(o.base) g.add(aluBase());
  var top=H-0.22, bottom=Math.max(0.45,H*0.18);
  for(var i=0;i<o.count;i++){
    var par=compParFixture(o.color,0.06);
    par.position.set(0,o.count===1?top:top-i*(top-bottom)/(o.count-1),0.34);
    g.add(par);
  }
  g.userData.parCount=o.count; g.userData.h=H;
  return g;
}
function buildCompParColumn(color){
  var g=compParColumn({color:color});
  dim(g,V(0.85,0,0),V(0.85,3,0),"高 3 m",0.17,V(0.14,0,0),V(0.08,0,0));
  return {group:g,target:V(0,1.5,0),dist:6.2,
    name:"3m灯光立柱+帕灯 · 400铝架",
    dims:"高 3.0 m · 帕灯 5 台竖排",
    sub:"舞台台面上的灯光立柱：400 铝架 3 米加底座铁板，5 台帕灯竖排挂柱正面、灯头朝观众，只亮灯珠没有光束。夹在分屏之间用，颜色在下面调（「歌唱祖国」那场内侧黄绿、外侧紫粉）。",
    specs:[["立柱","400×400 铝架 · 高 3.0 m"],
      ["帕灯","5 台竖排 · "+(PAR_COLORS[color]||PAR_COLORS.purple)[0]+"灯珠 · 无光束"],
      ["底座","800×800 铁板"],
      ["参数","h / color / count 可调"]],
    note:"<b>组件调用：</b>EB.dengGuangLiZhu3m({color:\"purple\"})，原点在柱底中心，放台面把组 y 设成台高；灯珠跟全局效果开关。"};
}

/* 帕灯三脚升降灯光架（2026-12-18 作者发参考图、同意入库）：
   黑色三脚支架 + 手摇升降立杆，顶部 1.6m 横杆，杆上 4 台
   银色长筒帕灯、杆下挂 4 台黑色 LED 帕灯，灯头朝 +Z 只亮
   灯珠无光束，总高默认 2.5m（height 可调），color 默认暖白。
   小活动台口/侧光常用一件，原点在支架中心地面。 */
function _parStandCan(color,on,silver){
  var can=new THREE.Group(), col=PAR_COLORS[color]||PAR_COLORS.warmwhite;
  var r=silver?0.105:0.115, len=silver?0.34:0.19;
  if(silver){                                     /* 银色长筒帕灯（参考图上排） */
    cyl(can,r,len,M.alu,0,0,0,Math.PI/2,0,0,32);
    put(can,new THREE.CylinderGeometry(0.082,r,0.05,32),M.galvDark,0,0,-len/2-0.02,Math.PI/2);
    cyl(can,0.055,0.03,M.blackMetal,0,0,-len/2-0.055,Math.PI/2,0,0,20);
    put(can,new THREE.TorusGeometry(r,0.009,10,36),M.steel,0,0,len/2);
    put(can,new THREE.TorusGeometry(r+0.002,0.005,8,36),M.galvDark,0,0,-len/2+0.03);
    [-1,1].forEach(function(s){                   /* 筒口色片卡扣 */
      box(can,0.012,0.035,0.02,M.blackMetal,s*0.055,r+0.008,len/2-0.01);
    });
    cyl(can,0.016,0.035,M.blackMetal,0,r+0.012,-0.06,0,0,0,12); /* 顶部旋钮 */
  }else{                                          /* 黑色 LED 帕灯（参考图下排） */
    cyl(can,r,len,M.plastic,0,0,0,Math.PI/2,0,0,32);
    cyl(can,r+0.006,0.02,M.blackMetal,0,0,len/2-0.004,Math.PI/2,0,0,32);
    for(var i=0;i<3;i++)
      put(can,new THREE.TorusGeometry(r+0.002,0.004,8,32),M.plastic2,0,0,-0.02-i*0.03);
    rbox(can,0.11,0.09,0.035,0.008,M.plastic2,0,0,-len/2-0.012); /* 后盖电源盒 */
  }
  var fz=len/2-(silver?0.028:0.002);
  var dark=put(can,new THREE.CircleGeometry(r-0.004,32),M.hole,0,0,fz-0.004);
  dark.castShadow=false;
  var offMat=new THREE.MeshStandardMaterial({map:parLedOffTex(),roughness:0.38,metalness:0.15});
  var face=put(can,new THREE.CircleGeometry(r-0.013,32),
    on===false?offMat:new THREE.MeshBasicMaterial({map:parLedTex(color),toneMapped:false}),0,0,fz);
  face.castShadow=false;
  if(on!==false){
    _ebEffectMaterial(face,offMat);
    var gl=glowSprite(col[1],0.44); gl.material.opacity=0.7; gl.material.toneMapped=false;
    gl.position.z=len/2+0.06; can.add(gl);         /* 只亮灯珠，无光束 */
  }
  return can;
}
function compParStand(o){
  o=_ebOpts(o,{color:"warmwhite",height:2.5,on:true,bar:1.6});
  var g=new THREE.Group(), H=o.height, barY=H-0.40;
  var crankY=Math.min(1.35,barY-0.55);
  /* 三脚支架：轮毂 + 三腿（两前一后）+ 拉撑 + 橡胶脚 */
  cyl(g,0.042,0.11,M.plastic2,0,0.58,0,0,0,0,20);
  cyl(g,0.038,0.07,M.plastic2,0,0.20,0,0,0,0,20);
  [60,-60,180].forEach(function(deg){
    var a=deg*DEG, foot=V(Math.sin(a)*0.64,0.025,Math.cos(a)*0.64);
    tube(g,V(Math.sin(a)*0.045,0.58,Math.cos(a)*0.045),foot,0.015,M.blackMetal,12);
    tube(g,V(0,0.20,0),V(foot.x*0.58,0.58+(0.025-0.58)*0.58,foot.z*0.58),0.007,M.steel,8);
    tube(g,V(foot.x*0.93,0.055,foot.z*0.93),V(foot.x*1.03,0.012,foot.z*1.03),0.019,M.rubber,10);
  });
  starKnob(g,0.075,0.58,0,1);
  /* 升降立杆：外管 + 内管 + 手摇绞盘 */
  cyl(g,0.026,crankY+0.02,M.blackMetal,0,(crankY+0.14)/2,0,0,0,0,20);
  cyl(g,0.020,barY-crankY+0.06,M.iron,0,(barY+crankY)/2,0,0,0,0,18);
  cyl(g,0.034,0.05,M.plastic2,0,crankY+0.10,0,0,0,0,20);
  rbox(g,0.085,0.17,0.075,0.012,M.plastic2,0.01,crankY,0);      /* 绞盘壳 */
  cyl(g,0.028,0.02,M.blackMetal,0.06,crankY+0.02,0,0,0,Math.PI/2,18);
  tube(g,V(0.05,crankY+0.02,0),V(0.105,crankY+0.02,0),0.009,M.steel,10);
  tube(g,V(0.105,crankY+0.02,0),V(0.105,crankY-0.115,0.045),0.008,M.steel,10); /* 摇臂 */
  tube(g,V(0.105,crankY-0.115,0.045),V(0.205,crankY-0.115,0.045),0.0145,M.rubber,12); /* 手柄 */
  starKnob(g,-0.07,crankY+0.10,0,-1);
  /* 顶部横杆 1.6m + T 形座 */
  box(g,o.bar,0.032,0.032,M.blackMetal,0,barY,0);
  [-1,1].forEach(function(s){ box(g,0.02,0.04,0.04,M.rubber,s*(o.bar/2+0.004),barY,0); });
  box(g,0.07,0.09,0.07,M.plastic2,0,barY-0.045,0);
  starKnob(g,0,barY-0.05,0.075,1);
  /* 上 4 台银筒 + 下 4 台黑 LED，U 形支架夹横杆 */
  [-0.63,-0.21,0.21,0.63].forEach(function(x){
    [[1,true,0.12],[-1,false,0.22]].forEach(function(cfg){
      var s=cfg[0], cy=barY+s*0.255, armX=cfg[1]?0.122:0.132;
      box(g,0.055,0.05,0.055,M.blackMetal,x,barY+s*0.012,0);   /* 横杆夹座 */
      [-1,1].forEach(function(k){
        box(g,0.008,0.24,0.032,M.blackMetal,x+k*armX,barY+s*0.135,0);
        cyl(g,0.024,0.018,M.plastic2,x+k*(armX+0.008),cy,0,0,0,Math.PI/2,16);
      });
      box(g,armX*2,0.008,0.032,M.blackMetal,x,barY+s*0.022,0);
      var can=_parStandCan(o.color,o.on,cfg[1]);
      can.position.set(x,cy,0);
      can.rotation.order="YXZ";
      can.rotation.y=x*0.16; can.rotation.x=cfg[2];            /* 微外撇 + 下俯 */
      g.add(can);
      cable(g,[V(x,cy+0.02,-(cfg[1]?0.24:0.14)),
               V(x*0.92,barY+s*0.10,-0.20),
               V(x*0.45,barY-0.06,-0.10),
               V(0.03,barY-0.10,-0.055)],0.0055);
    });
  });
  cable(g,[V(0.03,barY-0.10,-0.055),V(0.07,crankY+0.25,-0.07),
           V(0.05,0.45,-0.09),V(0.30,0.03,-0.38),V(0.62,0.02,-0.55)],0.007);
  g.userData.parCount=8; g.userData.h=H; g.userData.barY=barY;
  return g;
}
function buildParStand(on,color,height){
  var H=height||2.5, g=compParStand({color:color,height:H,on:on});
  dim(g,V(1.18,0,0),V(1.18,H,0),"高 "+H+" m",0.13,V(0.09,0,0),V(0.06,0,0));
  dim(g,V(-0.8,H-0.40,0.55),V(0.8,H-0.40,0.55),"横杆 160",0.13,V(0,0.09,0),V(0,-0.14,0));
  return {group:g,target:V(0,H/2,0),dist:4.4+H*0.5,
    name:"帕灯灯光架 · 三脚升降"+(on===false?" · 关灯":""),
    dims:"总高 "+H+" m · 横杆 1.6 m · 帕灯 8 台",
    sub:"手摇升降三脚灯光架：顶部横杆上 4 台银色长筒帕灯、杆下挂 4 台黑色 LED 帕灯，灯头朝正面只亮灯珠没有光束，中间手摇柄升降。小活动台口两侧打面光侧光一件搞定，颜色和高度在下面调。",
    specs:[["架体","黑色三脚支架 + 手摇升降立杆"],
      ["横杆","1.6 m"],
      ["帕灯","上 4 银筒 + 下 4 黑 LED · "+(PAR_COLORS[color]||PAR_COLORS.warmwhite)[0]+"灯珠 · 无光束"],
      ["总高",H+" m（height 可调，推算待确认）"],
      ["调用","EB.paDengDengGuangJia · color / height"]],
    note:"<b>组件调用：</b>EB.paDengDengGuangJia({color:\"warmwhite\",height:2.5})，原点在支架中心地面、灯头朝 +Z；灯珠和辉光跟全局效果开关。"};
}

function buildCompAudio(kind){
  var g=new THREE.Group(), name,sub,specs,dist=6.5,target=V(0,1.1,0);
  if(kind==="flown"){
    var beam=compTrussRun(5.4,"alu"); beam.position.y=3.65; g.add(beam);
    [-1.7,1.7].forEach(function(x){ var a=compLineFlown(3.05); a.position.x=x; g.add(a); });
    name="音响组合 · 线阵吊挂一对"; dist=8.5; target=V(0,2.0,0);
    sub="左右各一组 4 只线阵弧形吊挂，带吊挂架和吊链；示意挂铝架横梁，也可以挂雷亚架。";
    specs=[["组合","线阵吊挂 ×2 组"],["单组","4 只双10寸"],["箱体","780×320×460 mm"],["吊挂","铝架或雷亚架 + 吊架"]];
  }else if(kind==="full"){
    [-1.9,1.9].forEach(function(x){ var f=compFullRange(); f.position.set(x,0,0.2); g.add(f); });
    [-0.85,0,0.85].forEach(function(x){
      var m=compMonitor(); m.position.set(x,0,0.75); m.rotation.y=Math.PI; g.add(m);
    });
    name="音响组合 · 全频落地+返听"; dist=5.6; target=V(0,0.45,0.2);
    sub="左右各一只单 15 寸全频直接落地，前面 3 只楔形返听对着演员。小活动标准一套。";
    specs=[["全频","单15寸 ×2 · 直接落地"],["返听","12寸楔形 ×3"],["箱体","全频 460×700×420 mm"]];
  }else{
    [-1.55,1.55].forEach(function(x){ var a=compLineGround(); a.position.x=x; g.add(a); });
    name="音响组合 · 落地线阵+低音炮"; dist=7.2;
    sub="左右各一组：大低音炮打底，上面 4 只线阵朝外弧叠放（下箱微前倾、上箱后倾）。没吊点的场子标准摆法。";
    specs=[["组合","落地式 ×2 组"],["单组","4 只朝外弧 + 低音炮"],["总高","约 1.95 m"],["低音炮","约 820×640×680 mm（推算待确认）"]];
  }
  return {group:g,target:target,dist:dist,name:name,dims:"常用音响组合组件",sub:sub,specs:specs,
    note:"<b>组件调用：</b>compLineGround / compLineFlown / compFullRange / compMonitor，场景里左右各放一组。"};
}
function buildCompBanner(key){
  var p=key.split("-"), H=parseFloat(p[0]), W=parseFloat(p[1]);
  var g=compBanner(W,H);
  dim(g,V(-W/2,0.02,0.85),V(W/2,0.02,0.85),"宽 "+W+" m",0.22,V(0,0.17,0));
  dim(g,V(-W/2-0.7,0,0.1),V(-W/2-0.7,H,0.1),"高 "+H+" m",0.22,V(0.16,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,H/2,-0.2),dist:Math.max(W*1.55+3.2,H*2.7),
    name:"桁架+喷绘 "+H+"×"+W+"m（高×宽）", dims:"高 "+H.toFixed(1)+" × 宽 "+W.toFixed(1)+" m",
    sub:"200 铁桁架"+(g.userData.small
      ?"四周边框：4 米以内中间不加桁架、没有中立柱，两端各一根后斜撑就够"
      :"四周边框加 "+(g.userData.cols-2)+" 根中立柱，每根立柱一根后斜撑，数量随尺寸加")
      +"。纯红色喷绘布满盖桁架正面、两边不露桁架，正面干净无钉子无扎带痕迹，固定扎带都在背面，无文字无图案、预留后期贴图位；底座铁板、配重沙袋齐全。点「背面」看架子。",
    specs:[["尺寸（高×宽）",H+"×"+W+" m"],["桁架","200×200 铁桁架"],
      ["立柱",g.userData.small?"2 根边柱 · 无中立柱":g.userData.cols+" 根（含 "+(g.userData.cols-2)+" 根中立柱）"],
      ["后斜撑",g.userData.braces+" 根"],["喷绘面","满盖正面不露桁架 · 纯红色无字待贴图"],
      ["支撑","后斜撑 + 铁板 + 沙袋"]],
    note:"<b>组件调用：</b>EB.hengJiaPenHui({size:\""+H+"x"+W+"\"})（高x宽），常用十一档 2×3 到 5×10；画面后期传 texture 整张替换。规则：高宽都在 4 米以内只四周边框加少量斜撑；更大的中立柱间距不超 3 米、每柱一斜撑。"};
}
/* ================================================================
   素材 11 · PVC 立体字（舞台斜坡 / 喷绘背景 / 签到墙）
   逐字从粗黑体字形提取轮廓再挤出板厚，文字内容、字高、颜色、
   厚度、字距和整排总宽都可调；不是贴图，带洞字也有真字洞。
   ================================================================ */
/* 字形轮廓提取：marching squares。val(i,j) 为网格点值（i 0..nx, j 0..ny），
   返回闭合轮廓点列数组（网格坐标，y 向下）。边交点按边缓存，
   相邻格共用同一点，轮廓才能严丝合缝拼成环。 */
function _msContours(val,nx,ny,iso){
  var cache={};
  function edgePt(kind,i,j){
    var k=kind+","+i+","+j;
    if(cache[k]) return cache[k];
    var a,b,t,p;
    if(kind==="h"){ a=val(i,j); b=val(i+1,j); t=(iso-a)/(b-a); p=[i+t,j]; }
    else { a=val(i,j); b=val(i,j+1); t=(iso-a)/(b-a); p=[i,j+t]; }
    cache[k]=p; return p;
  }
  var segs=[];
  for(var j=0;j<ny;j++) for(var i=0;i<nx;i++){
    var tl=val(i,j), tr=val(i+1,j), br=val(i+1,j+1), bl=val(i,j+1);
    var inTL=tl>=iso, inTR=tr>=iso, inBR=br>=iso, inBL=bl>=iso;
    var pts={};
    if(inTL!==inTR) pts.t=edgePt("h",i,j);
    if(inTR!==inBR) pts.r=edgePt("v",i+1,j);
    if(inBL!==inBR) pts.b=edgePt("h",i,j+1);
    if(inTL!==inBL) pts.l=edgePt("v",i,j);
    var keys=Object.keys(pts);
    if(keys.length===2) segs.push([pts[keys[0]],pts[keys[1]]]);
    else if(keys.length===4){          /* 鞍点：按格中心值决定连法 */
      var centerIn=(tl+tr+br+bl)/4>=iso;
      if(inTL===centerIn){ segs.push([pts.t,pts.r]); segs.push([pts.b,pts.l]); }
      else { segs.push([pts.l,pts.t]); segs.push([pts.r,pts.b]); }
    }
  }
  function key(p){ return p[0].toFixed(3)+","+p[1].toFixed(3); }
  var byPt={};
  segs.forEach(function(s,idx){
    s.forEach(function(p){ var k=key(p); (byPt[k]=byPt[k]||[]).push(idx); });
  });
  var used={}, loops=[];
  segs.forEach(function(s,idx){
    if(used[idx]) return;
    used[idx]=true;
    var loop=[s[0],s[1]], cur=s[1], guard=0;
    while(key(cur)!==key(loop[0]) && guard++<segs.length+5){
      var cands=byPt[key(cur)]||[], next=null;
      for(var c=0;c<cands.length;c++) if(!used[cands[c]]){ next=cands[c]; break; }
      if(next===null) break;
      used[next]=true;
      var sg=segs[next];
      cur=key(sg[0])===key(cur)?sg[1]:sg[0];
      if(key(cur)!==key(loop[0])) loop.push(cur);
    }
    if(loop.length>=3) loops.push(loop);
  });
  return loops;
}
/* 闭合轮廓抽稀（Douglas-Peucker）：从相距最远两点劈成两条链分别抽 */
function _simplifyLoop(pts,eps){
  if(pts.length<8) return pts;
  function dist(p,a,b){
    var dx=b[0]-a[0], dy=b[1]-a[1], L=Math.sqrt(dx*dx+dy*dy);
    if(!L) return Math.sqrt((p[0]-a[0])*(p[0]-a[0])+(p[1]-a[1])*(p[1]-a[1]));
    return Math.abs((p[0]-a[0])*dy-(p[1]-a[1])*dx)/L;
  }
  function dp(arr){
    if(arr.length<3) return arr;
    var a=arr[0], b=arr[arr.length-1], mi=-1, md=0;
    for(var i=1;i<arr.length-1;i++){
      var d=dist(arr[i],a,b);
      if(d>md){ md=d; mi=i; }
    }
    if(md<=eps) return [a,b];
    return dp(arr.slice(0,mi+1)).slice(0,-1).concat(dp(arr.slice(mi)));
  }
  var far=0, fd=0;
  for(var i=1;i<pts.length;i++){
    var d=(pts[i][0]-pts[0][0])*(pts[i][0]-pts[0][0])
         +(pts[i][1]-pts[0][1])*(pts[i][1]-pts[0][1]);
    if(d>fd){ fd=d; far=i; }
  }
  return dp(pts.slice(0,far+1)).slice(0,-1)
    .concat(dp(pts.slice(far).concat([pts[0]])).slice(0,-1));
}
function _loopArea(p){
  var a=0;
  for(var i=0;i<p.length;i++){
    var q=p[(i+1)%p.length];
    a+=p[i][0]*q[1]-q[0]*p[i][1];
  }
  return a/2;
}
function _ptInLoop(pt,loop){
  var inside=false;
  for(var i=0,j=loop.length-1;i<loop.length;j=i++){
    var a=loop[i], b=loop[j];
    if((a[1]>pt[1])!==(b[1]>pt[1])
       && pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0]) inside=!inside;
  }
  return inside;
}
function _glyphContoursGrid(ch,advancePx,font,S,pad,step){
  var c=document.createElement("canvas");
  c.width=Math.ceil(advancePx)+pad*2; c.height=S+pad*2;
  var ctx=c.getContext("2d",{willReadFrequently:true});
  ctx.font=font; ctx.textBaseline="alphabetic"; ctx.fillStyle="#000";
  ctx.fillText(ch,pad,pad+S*0.82);
  var data=ctx.getImageData(0,0,c.width,c.height).data;
  var nx=Math.floor((c.width-1)/step), ny=Math.floor((c.height-1)/step), vals=[];
  for(var j=0;j<=ny;j++){
    vals[j]=[];
    for(var i=0;i<=nx;i++)
      vals[j][i]=data[((j*step)*c.width+i*step)*4+3]/255;
  }
  return _msContours(function(i,j){ return vals[j][i]; },nx,ny,0.5)
    .filter(function(p){ return Math.abs(_loopArea(p))>1.2; })
    .map(function(p){ return _simplifyLoop(p,0.35); })
    .filter(function(p){ return p.length>=3; });
}
/* 轮廓分外框和字洞：按面积从大到小找最小包含环，偶数层是实体、
   奇数层是洞（口、日、团这类带洞字和分离笔画都能正确挤出） */
function _loopsToShapes(loops){
  var items=loops.map(function(p){
    return {pts:p,area:Math.abs(_loopArea(p)),parent:null,depth:0,shape:null};
  }).sort(function(a,b){ return b.area-a.area; });
  items.forEach(function(it,idx){
    for(var i=idx-1;i>=0;i--)
      if(_ptInLoop(it.pts[0],items[i].pts)){ it.parent=items[i]; break; }
    it.depth=it.parent?it.parent.depth+1:0;
  });
  function vecs(pts){
    return pts.map(function(p){ return new THREE.Vector2(p[0],p[1]); });
  }
  var shapes=[];
  items.forEach(function(it){
    if(it.depth%2===0){
      it.shape=new THREE.Shape(vecs(it.pts));
      shapes.push(it.shape);
    }
  });
  items.forEach(function(it){
    if(it.depth%2===1&&it.parent&&it.parent.shape)
      it.parent.shape.holes.push(new THREE.Path(vecs(it.pts)));
  });
  return shapes;
}
var PVC_COLORS={
  white:["白色",0xf4f4f0,0,0.52],
  red:  ["红色",0xc21d22,0,0.52],
  gold: ["金色",0xd9a527,0.68,0.32],
  blue: ["蓝色",0x1d4e9e,0,0.52],
  black:["黑色",0x1c1e22,0,0.55],
  grey: ["灰色",0x8b9096,0,0.55]
};
function _pvcColorInfo(key){
  if(typeof key==="number") return ["自定义色",key,0,0.52];
  if(typeof key==="string"&&key.charAt(0)==="#")
    return ["自定义色",parseInt(key.slice(1),16),0,0.52];
  return PVC_COLORS[key]||PVC_COLORS.white;
}
/* PVC 立体字本体：逐字提取粗黑体字形轮廓再真挤出厚度，不是贴图。
   h 为字高（字号高），thickness 为板厚，spacing 为字距（米，
   不传取字高 15%），totalW 传了就按整排总宽自动摊字距。
   原点在整排字中心，字背在 z=0、字面朝 +Z 挤出；实际宽高在
   userData.width / height。 */
function pvcLettersGroup(text,h,colorKey,thickness,spacing,totalW){
  h=Math.max(0.03,h||0.45);
  thickness=Math.max(0.003,thickness||0.02);
  var col=_pvcColorInfo(colorKey);
  var g=new THREE.Group(), inner=new THREE.Group(); g.add(inner);
  var chars=Array.from(String(text==null?"":text));
  var S=288,pad=36,step=3,scale=h/S;
  var font="700 "+S+"px 'PingFang SC','Hiragino Sans GB','Microsoft YaHei',"
          +"'Noto Sans SC',sans-serif";
  var mc=document.createElement("canvas").getContext("2d"); mc.font=font;
  var advs=chars.map(function(ch){
    return Math.max(0,mc.measureText(ch).width)*scale;
  });
  var sum=advs.reduce(function(a,b){ return a+b; },0);
  var gap=spacing==null?h*0.15:Math.max(0,spacing);
  if(totalW&&chars.length>1) gap=Math.max(0,(totalW-sum)/(chars.length-1));
  var mat=new THREE.MeshStandardMaterial({
    color:col[1],metalness:col[2],roughness:col[3]});
  var bevel=Math.min(0.003,thickness*0.12,h*0.008);
  var minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity,cursor=0;
  chars.forEach(function(ch,idx){
    if(!/^\s$/.test(ch)){
      var loops=_glyphContoursGrid(ch,advs[idx]/scale,font,S,pad,step)
        .map(function(loop){
          return loop.map(function(p){
            return [cursor+(p[0]*step-pad)*scale,
                    (pad+S/2-p[1]*step)*scale];
          });
        });
      loops.forEach(function(loop){ loop.forEach(function(p){
        minX=Math.min(minX,p[0]); maxX=Math.max(maxX,p[0]);
        minY=Math.min(minY,p[1]); maxY=Math.max(maxY,p[1]);
      });});
      _loopsToShapes(loops).forEach(function(shape){
        var geo=new THREE.ExtrudeGeometry(shape,{
          depth:Math.max(0.002,thickness-bevel*2),
          bevelEnabled:bevel>0.0005,bevelThickness:bevel,
          bevelSize:bevel*0.8,bevelSegments:1,curveSegments:4});
        geo.translate(0,0,bevel);
        var mesh=new THREE.Mesh(geo,mat);
        mesh.castShadow=true; mesh.receiveShadow=true;
        inner.add(mesh);
      });
    }
    cursor+=advs[idx]+(idx<chars.length-1?gap:0);
  });
  if(isFinite(minX)){
    inner.position.set(-(minX+maxX)/2,-(minY+maxY)/2,0);
    g.userData.width=maxX-minX; g.userData.height=maxY-minY;
  }else{
    g.userData.width=0; g.userData.height=0;
  }
  g.userData.text=String(text==null?"":text);
  g.userData.thickness=thickness;
  return g;
}
/* 把立体字贴到 1m 斜面斜坡的局部坐标：H 台高，t 为字中心在斜面
   上的位置（0=高端，1=坡脚，默认中段 0.52），x 横向偏移。
   场景里再把组平移到斜坡所在位置即可，角度自动贴合。 */
function pvcMountOnRamp(letters,H,t,x){
  H=H||0.7; t=t==null?0.52:t;
  var run=Math.sqrt(Math.max(1-H*H,0.01)), off=0.003;
  letters.position.set(x||0,H*(1-t)+run*off,run*t+H*off);
  letters.rotation.set(-Math.atan2(run,H),0,0);
  return letters;
}
function buildPvcLetters(colorKey,mount){
  var g=new THREE.Group(), col=_pvcColorInfo(colorKey);
  var letters=pvcLettersGroup("立体字",0.45,colorKey,0.02,null,null);
  var alone=mount==="alone", target,dist;
  if(alone){
    /* 深色底板衬字（蓝/黑字换浅板），白字单独看也不糊在地面里 */
    var boardMat=new THREE.MeshStandardMaterial({
      color:(colorKey==="blue"||colorKey==="black")?0xd8dce2:0x2b3038,
      roughness:0.92,metalness:0});
    box(g,letters.userData.width+0.58,0.82,0.04,boardMat,0,0.41,-0.045);
    letters.position.y=0.43;
    g.add(letters);
    dim(g,V(-letters.userData.width/2,0.02,0.30),
          V(letters.userData.width/2,0.02,0.30),
          "整排约 "+letters.userData.width.toFixed(2)+" m",0.11,V(0,0.09,0));
    dim(g,V(-letters.userData.width/2-0.42,0.43-letters.userData.height/2,0.025),
          V(-letters.userData.width/2-0.42,0.43+letters.userData.height/2,0.025),
          "字高 45cm",0.11,V(0.09,0,0),V(-0.06,0,0));
    target=V(0,0.40,0); dist=3.7;
  }else{
    var mat=stageMat(colorKey==="red"?"grey":"red");
    stageBox(g,3.4,0.7,1.5,mat,0,0.35,-0.75);          /* 台体节选 */
    g.add(makeRamp(0.7,mat,3.4,false));                 /* 正面斜坡 */
    pvcMountOnRamp(letters,0.7,0.52,0);
    g.add(letters);
    dim(g,V(-1.7,0.02,1.08),V(1.7,0.02,1.08),"斜坡宽 3.4 m",0.13,V(0,0.11,0));
    target=V(0,0.42,-0.15); dist=5.6;
  }
  return {group:g,target:target,dist:dist,
    name:"PVC立体字"+(alone?" · 单独看字":" · 贴斜坡"),
    dims:"单字宽高约 45 cm · 厚 2 cm · 整排约 "+letters.userData.width.toFixed(2)+" m",
    sub:"粗黑体字形真挤出的 PVC 立体字，不是贴图假字：带洞字、分离笔画都按原字成形，字背平整可贴舞台斜坡、喷绘背景和签到墙。页面里是「立体字」示例，场景调用时换成活动实际文字，字高、厚度、颜色和整排总宽都可调。",
    specs:[["示例文字","立体字（调用时换实际文字）"],["单字宽高","约 45 cm（可调）"],
      ["厚度","2 cm（可调）"],["颜色",col[0]],
      ["材质",colorKey==="gold"?"金色 PVC · 金属感":"PVC 板 · 哑光"],
      ["贴法","舞台斜坡 / 喷绘背景 / 签到墙"]],
    note:"<b>组件调用：</b>EB.pvcLiTiZi 传文字、字高、颜色、厚度，totalW 可控制整排宽度；贴斜坡再用 EB.pvcTieXiePo 自动对准斜面角度。默认白色，红、金、蓝、黑也可换。"};
}


/* ================================================================
   素材 12 · 仪式氛围（启动球）

   启动球：2026-12-18 作者同意入库。造型代码出自 GPT 派活试验
   （~/workspace/event-build-3d/gpt-启动球.js），整合时改了三处：
   正面从 -Z 转正到 +Z 朝观众（铭牌、高光一起翻）、发光核心和
   光晕登记进全局效果开关、铭牌留空无字（文字后期加）；球体去
   transmission（手机和软件渲染太重、球还发白看不见），改淡蓝
   透明清漆双面显边。
   深色方座金边、正面空白铭牌、金色托柱、透明水晶球内发光核心。
   总高约 1.57m，尺寸推算待确认。
   ================================================================ */
var BALL_COLORS={gold:[0xffb400,"金黄"],red:[0xff2a1e,"红色"],
  blue:[0x2f7bff,"蓝色"],purple:[0xa24dff,"紫色"],white:[0xffffff,"白色"],
  green:[0x20d95f,"绿色"]};
function launchBallGroup(colorKey,on){
  var glow=(typeof colorKey==="number")?colorKey
    :(BALL_COLORS[colorKey]||BALL_COLORS.gold)[0];
  var g=new THREE.Group();
  var baseMat=new THREE.MeshStandardMaterial({color:0x171b24,roughness:0.28,metalness:0.65});
  var goldMat=new THREE.MeshStandardMaterial({color:0xc69b48,metalness:0.85,roughness:0.22});
  var plateMat=new THREE.MeshStandardMaterial({color:0xd8d2c3,metalness:0.25,roughness:0.4});
  var columnMat=new THREE.MeshStandardMaterial({color:0xb99a62,metalness:0.85,roughness:0.2});
  /* 深色方座 + 上下金边 */
  rbox(g,0.5,0.9,0.5,0.012,baseMat,0,0.45,0);
  box(g,0.512,0.02,0.512,goldMat,0,0.882,0);   /* 金腰线，不盖住顶面 */
  box(g,0.512,0.02,0.512,goldMat,0,0.022,0);
  /* 正面铭牌（+Z 朝观众）：金框 + 空白牌面，文字后期加 */
  box(g,0.32,0.21,0.008,goldMat,0,0.55,0.254);
  box(g,0.30,0.19,0.008,plateMat,0,0.55,0.257);
  /* 金色托柱：底盘 + 收分柱身 + 托盘 */
  put(g,new THREE.CylinderGeometry(0.11,0.13,0.045,48),goldMat,0,0.925,0);
  put(g,new THREE.CylinderGeometry(0.045,0.065,0.22,32),columnMat,0,1.05,0);
  put(g,new THREE.CylinderGeometry(0.13,0.09,0.045,48),goldMat,0,1.18,0);
  /* 透明水晶球 */
  var ball=put(g,new THREE.SphereGeometry(0.175,64,48),
    new THREE.MeshPhysicalMaterial({color:0xcfe0ec,metalness:0.05,roughness:0.05,
      transparent:true,opacity:0.46,side:THREE.DoubleSide,
      clearcoat:1,clearcoatRoughness:0.03,envMapIntensity:2.0,depthWrite:false}),
    0,1.39,0);
  ball.renderOrder=3;
  if(on!==false){
    /* 发光核心 + 光晕：登记效果开关，一键关只剩水晶球和底座 */
    var core=put(g,new THREE.SphereGeometry(0.088,32,24),
      new THREE.MeshBasicMaterial({color:glow}),0,1.39,0);
    core.castShadow=false; _ebMarkEffect(core);
    var halo=put(g,new THREE.SphereGeometry(0.125,32,24),
      new THREE.MeshBasicMaterial({color:glow,transparent:true,opacity:0.22,
        side:THREE.BackSide,depthWrite:false}),0,1.39,0);
    halo.castShadow=false; halo.renderOrder=2; _ebMarkEffect(halo);
  }
  /* 球面高光（朝观众一侧） */
  var hi=put(g,new THREE.SphereGeometry(0.022,16,16),
    new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.8}),
    -0.065,1.46,0.105);
  hi.scale.set(1,1.5,0.45); hi.castShadow=false; hi.renderOrder=4;
  return g;
}
function buildLaunchBall(colorKey,on){
  var g=launchBallGroup(colorKey,on);
  var col=BALL_COLORS[colorKey]||BALL_COLORS.gold;
  dim(g,V(-0.25,0.02,0.55),V(0.25,0.02,0.55),"底座 50 cm",0.10,V(0,0.085,0));
  dim(g,V(0.48,0,0.05),V(0.48,1.565,0.05),"高约 1.57 m",0.10,V(0.09,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.85,0),dist:2.9,
    name:"启动球 · "+(on===false?"未点亮":col[1]+"发光"),
    dims:"总高约 1.57 m · 水晶球 Ø35 cm · 底座 50 × 50 cm",
    sub:"启动仪式用的水晶启动球：深色方座带金边、正面空白铭牌，金色托柱托着透明水晶球，领导手按球面、球心亮起来配合大屏和彩烟。发光颜色在下面切，右上角效果开关一键关发光只看模型。",
    specs:[["总高","约 1.57 m（推算待确认）"],["水晶球","Ø35 cm 透明"],
      ["底座","50×50 cm · 高 90 cm"],["铭牌","正面空白 · 文字后期加"],
      ["发光",(on===false?"关":col[1])+" · 颜色可切"],["调用","EB.qiDongQiu · color / scale"]],
    note:"<b>待确认：</b>2026-12-18 新增入库，底座、球径和总高按常见启动球推算；本地租赁款式（方座还是圆座、带不带底座发光字）不同，告诉我再对款。"};
}


/* ---- 仪式道具三件（2026-12-18 作者同意入库） ----
   剪彩套装 / 推杆启动台 / 揭牌架。造型出自 GPT 派活说明
   （~/workspace/event-build-3d/gpt-启动道具3件-说明.md，完整代码
   在原对话里），这里按说明造型在共享源里整合：正面一律 +Z 朝
   观众（GPT 原版 -Z 已转正），铭牌/牌匾留空无字、文字后期加。
   尺寸按常见租赁款推算，待作者给本地实际尺寸再调。 */
var CER_COLORS={red:0xb5121b,blue:0x1d4e9e,purple:0x6d2fa0,gold:0xc69b48};
function _cerMats(colorKey){
  var c=(typeof colorKey==="number")?colorKey:(CER_COLORS[colorKey]||CER_COLORS.red);
  return {
    satin:new THREE.MeshPhysicalMaterial({color:c,roughness:0.38,metalness:0,
      sheen:0.7,sheenColor:new THREE.Color(c).offsetHSL(0,0,0.18),
      side:THREE.DoubleSide}),
    satinDark:new THREE.MeshPhysicalMaterial({
      color:new THREE.Color(c).offsetHSL(0,0.02,-0.07),roughness:0.44,metalness:0,
      sheen:0.5,side:THREE.DoubleSide}),
    gold:new THREE.MeshStandardMaterial({color:0xc69b48,metalness:0.88,roughness:0.2}),
    goldBright:new THREE.MeshStandardMaterial({color:0xe3c078,metalness:0.92,roughness:0.14}),
    dark:new THREE.MeshStandardMaterial({color:0x191d26,metalness:0.55,roughness:0.3}),
    dark2:new THREE.MeshStandardMaterial({color:0x232833,metalness:0.4,roughness:0.42}),
    plate:new THREE.MeshStandardMaterial({color:0xd8d2c3,metalness:0.25,roughness:0.4})
  };
}
/* 参数曲面（绸带/绸布）：fn(u,v) 给 [x,y,z]，双面绸缎用 */
function _cerGrid(nx,ny,fn){
  var pos=[],idx=[];
  for(var j=0;j<=ny;j++) for(var i=0;i<=nx;i++){
    var p=fn(i/nx,j/ny); pos.push(p[0],p[1],p[2]);
  }
  for(var j2=0;j2<ny;j2++) for(var i2=0;i2<nx;i2++){
    var a=j2*(nx+1)+i2,b=a+1,d=a+nx+1,e=d+1;
    idx.push(a,d,b, b,d,e);
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
function _cerMesh(parent,geo,mat){
  var m=new THREE.Mesh(geo,mat);
  m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
/* 多层绸花：三层花瓣朝 +Z 张开 + 中心结，s 为整体缩放 */
function _cerRosette(mats,s){
  var g=new THREE.Group(), petal=new THREE.SphereGeometry(1,20,14);
  [[11,0.098,0.052,0.096,0.000,-0.42],[8,0.068,0.044,0.078,0.028,-0.22],
   [6,0.038,0.034,0.058,0.054,-0.05]].forEach(function(L,li){
    for(var i=0;i<L[0];i++){
      var holder=new THREE.Group();
      holder.rotation.z=(i+li*0.5)/L[0]*Math.PI*2; g.add(holder);
      var p=new THREE.Mesh(petal,li%2?mats.satinDark:mats.satin);
      p.scale.set(L[2],L[3],0.020);
      p.position.set(0,L[1],L[4]); p.rotation.x=L[5];
      p.castShadow=true; p.receiveShadow=true; holder.add(p);
    }
  });
  var knot=put(g,new THREE.SphereGeometry(0.040,24,18),mats.satinDark,0,0,0.062);
  knot.scale.set(1,1,0.62);
  put(g,new THREE.TorusGeometry(0.040,0.007,10,28),mats.goldBright,0,0,0.070);
  g.scale.setScalar(s||1);
  return g;
}
/* 金剪刀：双环手柄 + 交叉刀刃，枢纽在原点、刀刃朝上 */
function _cerScissors(mats){
  var g=new THREE.Group();
  var blade=new THREE.Shape();
  blade.moveTo(-0.012,-0.025); blade.lineTo(0.012,-0.025);
  blade.lineTo(0.005,0.155);
  blade.quadraticCurveTo(0.003,0.190,-0.002,0.205);
  blade.quadraticCurveTo(-0.008,0.150,-0.012,-0.025);
  var bladeGeo=new THREE.ExtrudeGeometry(blade,{depth:0.0035,bevelEnabled:true,
    bevelThickness:0.001,bevelSize:0.001,bevelSegments:1,curveSegments:12});
  bladeGeo.translate(0,0,-0.0018);
  [-1,1].forEach(function(s){
    var half=new THREE.Group();
    half.rotation.z=s*0.20; half.position.z=s*0.0045; g.add(half);
    _cerMesh(half,bladeGeo,mats.goldBright);
    tube(half,V(0,-0.015,0),V(s*0.012,-0.085,0),0.0065,mats.gold,12);
    var ring=put(half,new THREE.TorusGeometry(0.030,0.0065,12,32),mats.gold,
      s*0.016,-0.132,0);
    ring.scale.set(0.88,1.28,1);
  });
  put(g,new THREE.CylinderGeometry(0.011,0.011,0.016,20),mats.gold,0,0,0,Math.PI/2);
  return g;
}
function buildRibbonCutting(width,colorKey){
  var W=width||2.2, mats=_cerMats(colorKey), g=new THREE.Group();
  /* 两根金立柱：圆底座 + 柱身 + 领圈 + 球头 */
  var baseGeo=new THREE.LatheGeometry([[0.165,0.000],[0.165,0.016],[0.148,0.032],
    [0.095,0.058],[0.052,0.078],[0.034,0.092]].map(function(p){
      return new THREE.Vector2(p[0],p[1]); }),40);
  [-1,1].forEach(function(s){
    var x=s*W/2;
    put(g,baseGeo,mats.gold,x,0,0);
    put(g,new THREE.CylinderGeometry(0.026,0.030,0.035,28),mats.gold,x,0.105,0);
    put(g,new THREE.CylinderGeometry(0.0165,0.0165,0.90,24),mats.goldBright,x,0.56,0);
    put(g,new THREE.CylinderGeometry(0.025,0.025,0.022,28),mats.gold,x,0.955,0);
    put(g,new THREE.CylinderGeometry(0.010,0.018,0.035,20),mats.gold,x,1.005,0);
    put(g,new THREE.SphereGeometry(0.049,32,24),mats.goldBright,x,1.072,0);
  });
  /* 下垂红绸带：正弦弧，带面带轻微波浪 */
  _cerMesh(g,_cerGrid(72,6,function(t,vv){
    var v=vv*2-1, x=(t-0.5)*W;
    var yC=0.955-0.125*Math.sin(Math.PI*t);
    var dy=-0.125*Math.PI/W*Math.cos(Math.PI*t), len=Math.hypot(1,dy);
    return [x-dy/len*v*0.046, yC+1/len*v*0.046,
      0.011*Math.sin(Math.PI*t)*Math.sin(t*Math.PI*6+v*1.1)];
  }),mats.satin);
  /* 中央绸花下两条垂带（燕尾） */
  [-1,1].forEach(function(s){
    _cerMesh(g,_cerGrid(10,36,function(vv,u){
      var v=vv*2-1;
      return [s*(0.035+0.105*u+0.025*Math.sin(u*3.2))+v*0.037*(1-0.22*u),
        0.815-0.305*u+(1-Math.abs(v))*0.040*Math.pow(u,9),
        0.058+0.018*Math.sin(u*9+s*1.3)+0.008*v];
    }),s<0?mats.satin:mats.satinDark);
  });
  var flower=_cerRosette(mats,1);
  flower.position.set(0,0.835,0.045); g.add(flower);
  /* 金剪刀斜靠绸带右侧，刀刃朝上指着带面 */
  var sc=_cerScissors(mats);
  sc.position.set(0.30,0.735,0.085); sc.rotation.z=-0.38; g.add(sc);
  dim(g,V(-W/2,0.02,0.52),V(W/2,0.02,0.52),"立柱距 "+W+" m",0.11,V(0,0.09,0));
  dim(g,V(W/2+0.42,0,0.05),V(W/2+0.42,1.12,0.05),"高约 1.12",0.11,V(0.09,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.60,0),dist:Math.max(3.5,W*1.74),
    name:"剪彩套装", dims:"立柱距 "+W+" m · 柱高约 1.12 m · 红绸带绸花",
    sub:"开业剪彩用的整套：两根金立柱圆底座球头，中间下垂红绸带、中央大绸花带垂带，金剪刀斜靠在带边。立柱距离在下面切，摆台口正中朝观众。",
    specs:[["立柱距",W+" m（可调）"],["柱高","约 1.12 m（推算待确认）"],
      ["立柱","金色 · 圆底座 Ø33 cm · 球头"],["绸带","红色下垂 · 中央绸花+垂带"],
      ["剪刀","金剪刀 · 双环手柄"],["调用","EB.jianCaiTaoZhuang · width / color"]],
    note:"<b>待确认：</b>2026-12-18 新增入库，柱高和底座按常见剪彩立柱推算；本地款式（不锈钢还是金色、绸花大小）不同，告诉我再对款。"};
}
/* 斜面台座棱柱：profile 为 [z,y] 轮廓，沿 X 拉宽 */
function _cerPrism(profile,w){
  var pos=[];
  function tri(a,b,c){ pos.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]); }
  function pt(x,p){ return [x,p[1],p[0]]; }
  for(var i=0;i<profile.length;i++){
    var p=profile[i], q=profile[(i+1)%profile.length];
    tri(pt(-w/2,p),pt(w/2,p),pt(w/2,q));
    tri(pt(-w/2,p),pt(w/2,q),pt(-w/2,q));
  }
  for(var j=1;j<profile.length-1;j++){
    tri(pt(-w/2,profile[0]),pt(-w/2,profile[j]),pt(-w/2,profile[j+1]));
    tri(pt(w/2,profile[0]),pt(w/2,profile[j+1]),pt(w/2,profile[j]));
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.computeVertexNormals();
  return geo;
}
function buildLeverPodium(count){
  var n=Math.max(1,Math.min(7,count||3)), mats=_cerMats("red"), g=new THREE.Group();
  /* 深色台座 1.2×0.5×0.9，顶面斜向观众 */
  rbox(g,1.27,0.060,0.57,0.010,mats.dark2,0,0.030,0);
  box(g,1.23,0.014,0.53,mats.gold,0,0.068,0);
  _cerMesh(g,_cerPrism([[0.25,0.060],[0.25,0.820],[-0.25,0.930],[-0.25,0.060]],1.20),mats.dark);
  /* 斜面嵌板 + 金边 */
  var slope=Math.atan2(0.11,0.50);
  var top=box(g,1.10,0.012,0.44,mats.dark2,0,0.882,0); top.rotation.x=slope;
  var lip=box(g,1.20,0.016,0.020,mats.gold,0,0.826,0.252); lip.rotation.x=slope;
  /* 正面（+Z）：凹板 + 空白铭牌金框，文字后期加 */
  box(g,1.04,0.64,0.012,mats.dark2,0,0.45,0.252);
  box(g,0.60,0.22,0.010,mats.gold,0,0.50,0.260);
  box(g,0.57,0.19,0.010,mats.plate,0,0.50,0.264);
  /* 推杆：斜面带槽 + 金杆 + 球头，杆身微向后仰（待推状态） */
  for(var i=0;i<n;i++){
    var x=n===1?0:(i-(n-1)/2)*Math.min(0.32,0.88/(n-1));
    var frame=rbox(g,0.052,0.010,0.27,0.005,mats.gold,x,0.890,0.005);
    frame.rotation.x=slope;
    var slot=rbox(g,0.030,0.012,0.24,0.005,M.hole,x,0.893,0.005);
    slot.rotation.x=slope; slot.castShadow=false;
    put(g,new THREE.SphereGeometry(0.026,20,14),mats.gold,x,0.895,0.055);
    tube(g,V(x,0.895,0.055),V(x,1.205,-0.065),0.0095,mats.goldBright,16);
    put(g,new THREE.CylinderGeometry(0.016,0.013,0.030,18),mats.gold,x,1.205,-0.065)
      .rotation.x=-0.37;
    put(g,new THREE.SphereGeometry(0.040,32,24),mats.goldBright,x,1.245,-0.080);
  }
  dim(g,V(-0.60,0.02,0.62),V(0.60,0.02,0.62),"宽 1.2 m",0.11,V(0,0.09,0));
  dim(g,V(0.86,0,0.05),V(0.86,0.93,0.05),"台高约 0.9",0.11,V(0.09,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.66,0),dist:2.9,
    name:"推杆启动台 · "+n+" 杆", dims:"台座 1.2 × 0.5 m · 高约 0.9 m · "+n+" 根推杆",
    sub:"启动仪式推杆台：深色斜面台座带金边，斜面上 "+n+" 根金推杆球头带槽、微向后仰等着往前推，正面空白铭牌。杆数在下面切，铭牌文字后期加。",
    specs:[["台座","1.2×0.5 m · 高约 0.9 m（推算待确认）"],["推杆",n+" 根 · 金色球头带槽"],
      ["台面","斜面朝观众"],["铭牌","正面空白 · 文字后期加"],
      ["调用","EB.tuiGanQiDongTai · count"]],
    note:"<b>待确认：</b>2026-12-18 新增入库，台座尺寸按常见推杆台推算；本地款式（台身发光字、杆数、球头颜色）不同，告诉我再对款。"};
}
function buildPlaqueStand(colorKey){
  var mats=_cerMats(colorKey), g=new THREE.Group();
  /* 画架：两前腿 + 后撑 + 托槽， 金色方管 */
  [-1,1].forEach(function(s){
    squareBar(g,V(s*0.48,0.01,0.19),V(s*0.44,1.68,-0.035),0.034,mats.gold);
    put(g,new THREE.SphereGeometry(0.027,20,14),mats.goldBright,s*0.44,1.70,-0.038);
    box(g,0.07,0.018,0.10,mats.dark,s*0.48,0.009,0.19);
  });
  squareBar(g,V(0,1.58,-0.030),V(0,0.01,-0.60),0.032,mats.gold);
  box(g,0.07,0.018,0.10,mats.dark,0,0.009,-0.60);
  tube(g,V(-0.455,1.52,-0.018),V(0.455,1.52,-0.018),0.011,mats.gold,14);
  tube(g,V(-0.47,0.42,0.132),V(0.47,0.42,0.132),0.010,mats.gold,14);
  [-1,1].forEach(function(s){          /* 后撑拉链 */
    tube(g,V(s*0.465,0.78,0.082),V(0,0.78,-0.318),0.0035,M.iron,8);
  });
  box(g,1.02,0.026,0.095,mats.gold,0,0.838,0.115);        /* 托槽 */
  [-1,1].forEach(function(s){
    box(g,0.030,0.075,0.014,mats.goldBright,s*0.42,0.885,0.158);
  });
  /* 牌匾 1.2×0.6：深色金边、牌面留空，微后仰靠画架 */
  var plaque=new THREE.Group();
  plaque.position.set(0,1.165,0.072); plaque.rotation.x=-0.075; g.add(plaque);
  rbox(plaque,1.24,0.64,0.030,0.008,mats.gold,0,0,0);
  box(plaque,1.20,0.60,0.014,mats.dark,0,0,0.014);
  box(plaque,1.10,0.50,0.008,mats.dark2,0,0,0.022);
  /* 红绸布：罩住上部，波浪下摆、两边垂得长些，顶面和背面都包住 */
  function folds(x,v){ return 0.013*Math.sin(x*29)+0.008*Math.sin(x*47+1.7)+0.010*v*Math.sin(x*21); }
  _cerMesh(plaque,_cerGrid(72,26,function(u,v){
    var x=(u-0.5)*1.34;
    var hem=-0.015-0.135*Math.pow(Math.abs(x)/0.67,3)+0.020*Math.sin(x*17);
    var wrap=Math.pow(Math.max(0,(Math.abs(x)-0.58)/0.09),2)*0.075;
    return [x, 0.345+(hem-0.345)*v, 0.052+folds(x,v)+0.016*Math.sin(Math.PI*v)-wrap];
  }),mats.satin);
  _cerMesh(plaque,_cerGrid(72,8,function(u,v){            /* 顶面 */
    var x=(u-0.5)*1.34;
    return [x, 0.345+0.020*Math.sin(Math.PI*v)+0.005*Math.sin(x*29), 0.055-0.135*v];
  }),mats.satin);
  _cerMesh(plaque,_cerGrid(72,18,function(u,v){           /* 背面垂布 */
    var x=(u-0.5)*1.34;
    var hem=0.030-0.070*Math.pow(Math.abs(x)/0.67,3)+0.015*Math.sin(x*15);
    return [x, 0.345+(hem-0.345)*v, -0.078-folds(x,v)];
  }),mats.satinDark);
  [-1,1].forEach(function(s){                              /* 下摆金穗 */
    tube(plaque,V(s*0.575,-0.128,0.062),V(s*0.575,-0.185,0.066),0.0035,mats.goldBright,8);
    put(plaque,new THREE.SphereGeometry(0.013,16,12),mats.goldBright,s*0.575,-0.192,0.066);
    put(plaque,new THREE.ConeGeometry(0.019,0.075,20),mats.gold,s*0.575,-0.240,0.066,Math.PI);
  });
  var flower=_cerRosette(mats,0.78);
  flower.position.set(0,0.305,0.085); plaque.add(flower);
  dim(g,V(-0.60,0.02,0.58),V(0.60,0.02,0.58),"牌匾 1.2 m",0.11,V(0,0.09,0));
  dim(g,V(0.92,0,0.05),V(0.92,1.72,0.05),"架高约 1.72",0.11,V(0.09,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.88,0),dist:3.2,
    name:"揭牌架", dims:"牌匾 1.2 × 0.6 m · 架高约 1.72 m · 红绸布",
    sub:"揭牌仪式用的画架牌匾：金色画架两前腿后撑，深色金边牌匾牌面留空，红绸布罩住上部、波浪下摆带金穗、顶上绸花。牌面文字后期加，点「背面」看后撑。",
    specs:[["牌匾","1.2×0.6 m · 深色金边 · 留空"],["架高","约 1.72 m（推算待确认）"],
      ["画架","金色 · 两前腿+后撑+托槽"],["绸布","红色 · 波浪下摆+金穗+绸花"],
      ["调用","EB.jiePaiJia · color"]],
    note:"<b>待确认：</b>2026-12-18 新增入库，牌匾和架高按常见揭牌架推算；本地款式（木画架还是金属、牌匾尺寸）不同，告诉我再对款。"};
}



/* ================================================================
   素材 13 · GPT 派活 15 件（2026-12-18 作者同意全部入库）

   说明见 ~/workspace/event-build-3d/gpt-15件-说明.md，完整原代码在
   原对话里；这里按说明的造型与参数在共享源里整合。正面一律 +Z
   朝观众，迎宾牌/易拉宝/X展架/促销台等画面留空无字、文字后期加；
   香槟杯不用 transmission，改轻量透明材质；花篮花叶用固定分布，
   不用 Math.random。尺寸按常见租赁/展陈款推算，待本地实际尺寸再调。
   ================================================================ */
var _eb15Colors={red:0xb5121b,blue:0x1d4e9e,pink:0xe85d9e,purple:0x6d2fa0,
  yellow:0xf0b51d,gold:0xc69b48,white:0xf4f1e8,cream:0xeadfc8,grey:0x666c74,
  green:0x1d7a4d,black:0x23262b};
function _eb15Color(key,fallback){
  return (typeof key==="number")?key:(_eb15Colors[key]||_eb15Colors[fallback||"red"]);
}
function _eb15Mat(color,rough,metal){
  return new THREE.MeshStandardMaterial({color:color,roughness:rough===undefined?0.55:rough,
    metalness:metal||0});
}
function _eb15Blank(tex,color){
  return tex?new THREE.MeshStandardMaterial({map:tex,roughness:0.72,metalness:0})
    :_eb15Mat(color===undefined?0xf4f4ef:color,0.9,0);
}
function _eb15Lathe(parent,pts,mat,x,y,z,seg){
  return put(parent,new THREE.LatheGeometry(pts.map(function(p){
    return new THREE.Vector2(p[0],p[1]); }),seg||40),mat,x||0,y||0,z||0);
}
function _eb15Note(text){
  return "<b>待确认：</b>2026-12-18 新增入库，"+text+"按常见款推算；本地实际款式和尺寸不同，告诉我再对款。";
}

/* ---- 香槟塔：圆桌垂布 + 宽口香槟杯方阵叠塔，layers 默认 4 ---- */
function buildChampagneTower(layers){
  var L=Math.max(2,Math.min(6,Math.round(layers||4))), g=new THREE.Group();
  var spacing=0.116, baseW=(L-1)*spacing+0.11, tableR=Math.max(0.47,baseW/2+0.20);
  var clothMat=new THREE.MeshStandardMaterial({color:0xf1eadc,roughness:0.86,
    metalness:0,side:THREE.DoubleSide});
  var gold=_cerMats("red").gold;
  /* 圆桌：垂布竖褶到近地面 + 桌面 + 金色腰带 */
  _cerMesh(g,_cerGrid(96,10,function(u,v){
    var a=u*Math.PI*2, r=tableR-0.018*v+0.010*Math.sin(a*24)*(0.25+0.75*v);
    return [Math.sin(a)*r,0.765-0.753*v,Math.cos(a)*r];
  }),clothMat);
  put(g,new THREE.CylinderGeometry(tableR+0.012,tableR+0.012,0.028,64),clothMat,0,0.772,0);
  put(g,new THREE.TorusGeometry(tableR-0.004,0.009,10,72),gold,0,0.735,0,Math.PI/2);
  put(g,new THREE.CylinderGeometry(baseW/2+0.045,baseW/2+0.062,0.018,56),M.chrome,0,0.795,0);
  /* 轻量透明杯：不用 transmission，淡蓝透明面 + 杯口亮边 + 酒面 */
  var glassMat=new THREE.MeshStandardMaterial({color:0xaecbd9,roughness:0.06,metalness:0.05,
    transparent:true,opacity:0.30,side:THREE.DoubleSide,depthWrite:false});
  var rimMat=new THREE.MeshStandardMaterial({color:0x7fa2b5,roughness:0.12,metalness:0.1,
    transparent:true,opacity:0.95,depthWrite:false});
  var wineMat=new THREE.MeshStandardMaterial({color:0xd99a26,roughness:0.18,metalness:0,
    transparent:true,opacity:0.82});
  var cupGeo=new THREE.LatheGeometry([[0.001,0],[0.035,0],[0.035,0.004],[0.007,0.010],
    [0.0045,0.072],[0.013,0.088],[0.034,0.104],[0.050,0.132],[0.054,0.160]].map(function(p){
      return new THREE.Vector2(p[0],p[1]); }),28);
  var rimGeo=new THREE.TorusGeometry(0.054,0.0016,6,32);
  var wineGeo=new THREE.CylinderGeometry(0.047,0.041,0.005,28);
  var count=0;
  for(var i=0;i<L;i++){
    var n=L-i, y=0.804+i*0.158;
    for(var ix=0;ix<n;ix++) for(var iz=0;iz<n;iz++){
      var x=(ix-(n-1)/2)*spacing, z=(iz-(n-1)/2)*spacing, cup=new THREE.Group();
      cup.position.set(x,y,z); g.add(cup); count++;
      var body=new THREE.Mesh(cupGeo,glassMat);
      body.castShadow=false; body.receiveShadow=true; body.renderOrder=3; cup.add(body);
      var rim=new THREE.Mesh(rimGeo,rimMat);
      rim.rotation.x=Math.PI/2; rim.position.y=0.160; rim.renderOrder=4; cup.add(rim);
      var wine=new THREE.Mesh(wineGeo,wineMat);
      wine.position.y=0.143; wine.castShadow=false; cup.add(wine);
    }
  }
  /* 桌边一瓶香槟：深绿瓶身、金箔、空白酒标 */
  var bx=tableR-0.12, bz=-0.19, bottle=new THREE.Group();
  bottle.position.set(bx,0.786,bz); g.add(bottle);
  _eb15Lathe(bottle,[[0.001,0],[0.046,0],[0.048,0.018],[0.048,0.185],[0.040,0.235],
    [0.016,0.285],[0.014,0.330],[0.018,0.340],[0.018,0.355]],
    new THREE.MeshStandardMaterial({color:0x173d2a,roughness:0.16,metalness:0.05}),0,0,0,36);
  put(bottle,new THREE.CylinderGeometry(0.049,0.049,0.085,36,1,true,-0.85,1.7),
    _eb15Mat(0xeadfc8,0.72,0),0,0.095,0);
  put(bottle,new THREE.CylinderGeometry(0.016,0.019,0.075,24),gold,0,0.320,0);
  var totalH=0.804+(L-1)*0.158+0.160;
  dim(g,V(-tableR,0.02,tableR+0.24),V(tableR,0.02,tableR+0.24),
    "圆桌 Ø"+(tableR*2).toFixed(2),0.10,V(0,0.085,0));
  dim(g,V(tableR+0.30,0,0.05),V(tableR+0.30,totalH,0.05),
    "高约 "+totalH.toFixed(2),0.10,V(0.085,0,0),V(0.05,0,0));
  return {group:g,target:V(0,totalH*0.54,0),dist:2.35+L*0.18,
    name:"香槟塔 · "+L+" 层", dims:L+" 层 · "+count+" 只宽口杯 · 总高约 "+totalH.toFixed(2)+" m",
    sub:"开业和庆典倒香槟用的整组：垂布圆桌上宽口香槟杯方阵叠成 "+L+" 层塔，桌边一瓶香槟。杯子是轻量透明材质，层数在下面切。",
    specs:[["层数",L+" 层（默认 4，可调）"],["杯数",count+" 只宽口香槟杯"],
      ["圆桌","Ø"+(tableR*2).toFixed(2)+" m · 垂布到地"],["总高","约 "+totalH.toFixed(2)+" m（推算待确认）"],
      ["调用","EB.xiangBinTa · layers"]],
    note:_eb15Note("桌径、杯型和层高")};
}

/* ---- 颁奖台：一二三名三块台，名次牌留空后期加字 ---- */
function buildAwardsPodium(colorKey){
  var c=_eb15Color(colorKey,"red"), g=new THREE.Group(), mats=_cerMats("red");
  var body=_eb15Mat(c,0.62,0), dark=_eb15Mat(new THREE.Color(c).offsetHSL(0,0.02,-0.08),0.68,0);
  var blocks=[[-0.75,0.42,0xc7ccd2],[0,0.60,0xd9a527],[0.75,0.28,0xb87333]];
  blocks.forEach(function(b){
    var x=b[0], h=b[1];
    rbox(g,0.74,0.045,0.66,0.008,dark,x,0.023,0);
    rbox(g,0.72,h-0.035,0.62,0.012,body,x,(h-0.035)/2+0.035,0);
    rbox(g,0.76,0.035,0.66,0.008,_eb15Mat(0x2b2e34,0.92,0),x,h+0.008,0); /* 防滑台面 */
    box(g,0.58,h-0.13,0.012,dark,x,h/2+0.01,0.313);                      /* 正面凹板 */
    box(g,0.62,0.014,0.014,mats.gold,x,h-0.055,0.318);
    box(g,0.62,0.014,0.014,mats.gold,x,0.075,0.318);
    var medalR=Math.min(0.112,h*0.31);
    var medal=put(g,new THREE.CylinderGeometry(medalR,medalR,0.018,40),
      _eb15Mat(b[2],0.24,0.82),x,h/2+0.015,0.326,Math.PI/2);
    medal.castShadow=false;
    put(g,new THREE.CylinderGeometry(medalR*0.80,medalR*0.80,0.020,40),_eb15Mat(0xf4f1e8,0.5,0.05),
      x,h/2+0.015,0.329,Math.PI/2).castShadow=false;                    /* 名次牌留空 */
  });
  dim(g,V(-1.13,0.02,0.62),V(1.13,0.02,0.62),"总宽约 2.26 m",0.11,V(0,0.09,0));
  dim(g,V(1.42,0,0.05),V(1.42,0.626,0.05),"冠军台 60",0.11,V(0.09,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.34,0),dist:3.8,
    name:"颁奖台 · 一二三名", dims:"总宽约 2.26 m · 台高 42 / 60 / 28 cm",
    sub:"三块独立颁奖台：中间冠军最高、左二右三，防滑台面，正面金银铜圆牌留空、名次字后期加。台身颜色在下面切。",
    specs:[["单块","72×62 cm"],["台高","42 / 60 / 28 cm（推算待确认）"],
      ["台面","深色防滑面"],["名次牌","正面留空 · 后期加字"],["调用","EB.banJiangTai · color"]],
    note:_eb15Note("单块尺寸和三档高度")};
}

/* ---- 开业花篮：三脚架 + 编织篮 + 固定分布花叶 + 空白贺卡/垂带 ---- */
function buildFlowerBasket(colorKey){
  var g=new THREE.Group(), mats=_cerMats("red");
  var schemes={red:[0xc21d22,0xe85d9e,0xf3e3c2,0x8e1420],
    pink:[0xe85d9e,0xf3a6c4,0xfff0e6,0xc94f7c],
    yellow:[0xf0b51d,0xffd45e,0xfff3d6,0xe96a17],
    purple:[0x7d3fd1,0xb388e8,0xf1e6ff,0xe85d9e],
    white:[0xf7f2e7,0xeadfc8,0xffffff,0xd8c9a8]};
  var palette=(typeof colorKey==="number")?[colorKey,0xf3e3c2,0xe85d9e,colorKey]
    :(schemes[colorKey]||schemes.red);
  var wood=_eb15Mat(0x7a5636,0.78,0), woodDark=_eb15Mat(0x5d4028,0.82,0);
  /* 木三脚架 */
  [[-0.39,0.25],[0.39,0.25],[0,-0.43]].forEach(function(p){
    tube(g,V(0,0.94,-0.02),V(p[0],0.015,p[1]),0.018,wood,12);
    put(g,new THREE.SphereGeometry(0.024,14,10),woodDark,p[0],0.018,p[1]);
  });
  tube(g,V(-0.255,0.36,0.155),V(0.255,0.36,0.155),0.010,wood,10);
  tube(g,V(-0.255,0.36,0.155),V(0,0.36,-0.285),0.009,wood,10);
  tube(g,V(0.255,0.36,0.155),V(0,0.36,-0.285),0.009,wood,10);
  put(g,new THREE.CylinderGeometry(0.055,0.065,0.07,24),woodDark,0,0.93,-0.02);
  /* 编织篮：收分篮身 + 横向篾圈 + 竖篾 */
  var basketMat=new THREE.MeshStandardMaterial({color:0xa87a45,roughness:0.86,
    metalness:0,side:THREE.DoubleSide});
  _eb15Lathe(g,[[0.10,0],[0.19,0.015],[0.235,0.09],[0.285,0.20],[0.305,0.27]],
    basketMat,0,0.86,0,48);
  [[0.205,0.895],[0.250,0.975],[0.292,1.055],[0.310,1.125]].forEach(function(p){
    put(g,new THREE.TorusGeometry(p[0],0.009,8,48),wood,p[0]*0,p[1],0,Math.PI/2);
  });
  for(var i=0;i<24;i++){
    var a=i/24*Math.PI*2;
    tube(g,V(Math.sin(a)*0.19,0.875,Math.cos(a)*0.19),
      V(Math.sin(a)*0.306,1.125,Math.cos(a)*0.306),0.0045,woodDark,6);
  }
  put(g,new THREE.CylinderGeometry(0.285,0.285,0.025,40),_eb15Mat(0x24402a,0.95,0),0,1.115,0);
  var foliage=put(g,new THREE.SphereGeometry(1,36,24),_eb15Mat(0x2b5234,0.96,0),0,1.29,0);
  foliage.scale.set(0.405,0.325,0.245);   /* 叶芯托住花面，不透空 */
  /* 花叶固定分布：斐波那契球面点列，每次打开都一样，不用随机数 */
  var petalGeo=new THREE.SphereGeometry(1,12,8), centerGeo=new THREE.SphereGeometry(0.017,12,8);
  var flowerMats=palette.map(function(c){ return _eb15Mat(c,0.62,0); });
  var centerMat=_eb15Mat(0xf2c94c,0.7,0);
  var leafMats=[_eb15Mat(0x2e6b3e,0.78,0),_eb15Mat(0x3f8550,0.78,0),_eb15Mat(0x245434,0.82,0)];
  function domePoint(i,n,phase,rx,ry,rz){
    var yy=1-1.68*(i+0.5)/n, rr=Math.sqrt(Math.max(0,1-yy*yy));
    var a=phase+i*2.399963;
    return {p:V(Math.cos(a)*rr*rx,1.305+yy*ry,Math.sin(a)*rr*rz),
      n:V(Math.cos(a)*rr,yy,Math.sin(a)*rr).normalize()};
  }
  for(var f=0;f<54;f++){
    var d=domePoint(f,54,0.35,0.43,0.35,0.27), flower=new THREE.Group();
    flower.position.copy(d.p); g.add(flower);
    flower.lookAt(d.p.clone().add(d.n));
    var s=0.98+0.16*Math.sin(f*2.7)+((f%5)===0?0.14:0);
    flower.scale.setScalar(s);
    for(var p=0;p<6;p++){
      var pa=p/6*Math.PI*2+f*0.37, petal=new THREE.Mesh(petalGeo,flowerMats[(f+p)%4]);
      petal.scale.set(0.027,0.045,0.013);
      petal.position.set(Math.cos(pa)*0.036,Math.sin(pa)*0.036,0.002);
      petal.rotation.z=pa-Math.PI/2; petal.castShadow=true; flower.add(petal);
    }
    var cen=new THREE.Mesh(centerGeo,centerMat);
    cen.position.z=0.016; cen.scale.z=0.65; flower.add(cen);
  }
  for(var l=0;l<46;l++){
    var ld=domePoint(l,46,1.45,0.455,0.335,0.285), leaf=new THREE.Mesh(petalGeo,leafMats[l%3]);
    leaf.scale.set(0.026,0.082,0.008);
    leaf.position.copy(ld.p); leaf.castShadow=true; g.add(leaf);
    leaf.lookAt(ld.p.clone().add(ld.n));
    leaf.rotateZ(l*1.71);
  }
  /* 正面红绸花 + 两条空白垂带 + 右上空白贺卡 */
  [-1,1].forEach(function(s){
    _cerMesh(g,_cerGrid(6,24,function(u,v){
      var vv=u*2-1;
      return [s*(0.085+0.035*v)+vv*0.046,1.045-0.475*v+(1-Math.abs(vv))*0.035*Math.pow(v,8),
        0.285+0.018*Math.sin(v*8+s)+0.006*vv];
    }),s<0?mats.satin:mats.satinDark);
  });
  var bow=_cerRosette(mats,0.58); bow.position.set(0,1.055,0.285); g.add(bow);
  tube(g,V(0.16,1.22,0.02),V(0.34,1.61,0.05),0.004,woodDark,8);
  var card=new THREE.Group(); card.position.set(0.37,1.69,0.06); card.rotation.z=-0.07; g.add(card);
  rbox(card,0.175,0.255,0.008,0.006,_eb15Mat(0xb5121b,0.62,0),0,0,0);
  box(card,0.150,0.230,0.006,_eb15Mat(0xfff8ea,0.86,0),0,0,0.006);
  dim(g,V(-0.46,0.02,0.58),V(0.46,0.02,0.58),"花面宽约 92",0.10,V(0,0.085,0));
  dim(g,V(0.72,0,0.05),V(0.72,1.82,0.05),"高约 1.82",0.10,V(0.085,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.94,0),dist:3.5,
    name:"开业花篮", dims:"花面宽约 92 cm · 总高约 1.82 m · 三脚架",
    sub:"开业迎宾花篮：木三脚架托编织篮，满篮花叶固定排布，正面红绸花垂带和空白贺卡，贺词后期加。花色在下面切。",
    specs:[["总高","约 1.82 m（推算待确认）"],["花面","宽约 92 cm · 固定分布"],
      ["架体","木三脚架 + 编织篮"],["贺卡/垂带","留空 · 后期加字"],["调用","EB.huaLan · color"]],
    note:_eb15Note("架高、花面大小和花材配色")};
}

/* ---- 奠基石：花岗岩碑石 + 两层底座 + 砂床 + 红绸，碑面留空 ---- */
var _eb15GraniteTex=makeTex(512,384,function(g,w,h){
  g.fillStyle="#777d84"; g.fillRect(0,0,w,h);
  var shades=["#8b9299","#646a71","#a7adb3","#4f555c","#c2c7cb","#383d43"];
  for(var i=0;i<11000;i++){
    g.fillStyle=shades[i%shades.length];
    g.globalAlpha=0.35+((i*37)%50)/100;
    var hx=Math.sin(i*127.1)*43758.5453, hy=Math.sin(i*311.7)*12543.123;
    g.fillRect((hx-Math.floor(hx))*w,(hy-Math.floor(hy))*h,1+((i*13)%3),1+((i*7)%2));
  }
  g.globalAlpha=0.16; g.strokeStyle="#e3e6e8"; g.lineWidth=1.2;
  for(var j=0;j<9;j++){
    g.beginPath(); g.moveTo(0,34+j*43);
    g.bezierCurveTo(w*0.3,10+j*47,w*0.65,70+j*38,w,28+j*44); g.stroke();
  }
  g.globalAlpha=1;
});
function buildFoundationStone(){
  var g=new THREE.Group(), mats=_cerMats("red");
  var granite=new THREE.MeshStandardMaterial({map:_eb15GraniteTex,roughness:0.42,metalness:0.04});
  var graniteDark=new THREE.MeshStandardMaterial({map:_eb15GraniteTex,color:0x9aa0a6,
    roughness:0.34,metalness:0.04});
  var sand=_eb15Mat(0xbf9f72,0.98,0);
  rbox(g,1.62,0.075,0.92,0.035,sand,0,0.038,0);
  [[-0.52,0.24,0.30],[0.48,0.26,0.34],[0.02,-0.27,0.38]].forEach(function(p){
    var mound=put(g,new THREE.SphereGeometry(p[2],28,14),sand,p[0],0.045,p[1]);
    mound.scale.set(1,0.16,0.56);
  });
  rbox(g,1.28,0.13,0.58,0.012,graniteDark,0,0.125,0);
  rbox(g,1.12,0.10,0.46,0.010,granite,0,0.235,0);
  rbox(g,0.96,0.68,0.20,0.018,granite,0,0.625,0);
  box(g,0.84,0.56,0.012,graniteDark,0,0.625,0.104);       /* 抛光碑面，留空 */
  box(g,0.88,0.016,0.014,_eb15Mat(0x565c63,0.4,0.05),0,0.913,0.106);
  box(g,0.88,0.016,0.014,_eb15Mat(0x565c63,0.4,0.05),0,0.337,0.106);
  /* 红绸带绕过碑顶 + 正面绸花 */
  box(g,0.15,0.70,0.014,mats.satin,0,0.625,0.116);
  box(g,0.15,0.014,0.235,mats.satin,0,0.972,0);
  box(g,0.15,0.70,0.014,mats.satinDark,0,0.625,-0.108);
  var flower=_cerRosette(mats,0.82); flower.position.set(0,0.86,0.125); g.add(flower);
  dim(g,V(-0.48,0.02,0.72),V(0.48,0.02,0.72),"碑宽 96",0.10,V(0,0.085,0));
  dim(g,V(0.92,0,0.05),V(0.92,0.98,0.05),"总高约 98",0.10,V(0.085,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.52,0),dist:3.2,
    name:"奠基石", dims:"碑石 96 × 68 cm · 砂床底座 · 总高约 98 cm",
    sub:"奠基仪式花岗岩碑石：抛光碑面留空、项目名后期加，两层石底座坐在砂床上，红绸带绕碑顶带绸花。",
    specs:[["碑石","96×68×20 cm（推算待确认）"],["材质","灰花岗岩 · 抛光碑面"],
      ["底座","两层石座 + 砂床"],["碑面","留空 · 后期加字"],["调用","EB.dianJiShi"]],
    note:_eb15Note("碑石尺寸、石色和砂床大小")};
}

/* ---- 红地毯：length 沿 Z、width 沿 X，前端朝 +Z ---- */
function buildRedCarpet(length,width){
  var L=Math.max(1,length||10), W=Math.max(0.6,width||2), g=new THREE.Group();
  var tex=carpetTex.clone();
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1,W*1.6),Math.max(1,L*1.6)); tex.needsUpdate=true;
  var topMat=new THREE.MeshStandardMaterial({map:tex,roughness:0.97,metalness:0});
  var edge=_eb15Mat(0x6d1016,0.94,0);
  box(g,W,0.018,L,edge,0,0.009,0);
  var top=put(g,new THREE.PlaneGeometry(W-0.018,L-0.018),topMat,0,0.019,0,-Math.PI/2);
  top.castShadow=false;
  [-1,1].forEach(function(s){ box(g,0.026,0.006,L-0.02,edge,s*(W/2-0.026),0.021,0); });
  for(var z=-L/2+2;z<L/2-0.4;z+=2)
    box(g,W-0.07,0.003,0.010,_eb15Mat(0x7c151c,0.96,0),0,0.021,z).castShadow=false;
  dim(g,V(-W/2,0.025,L/2+0.42),V(W/2,0.025,L/2+0.42),"宽 "+W+" m",0.17,V(0,0.14,0));
  dim(g,V(W/2+0.48,0.025,-L/2),V(W/2+0.48,0.025,L/2),"长 "+L+" m",0.17,V(0,0.14,0));
  return {group:g,target:V(0,0.05,0),dist:Math.max(5.5,L*1.08+2.2),
    name:"红地毯 · "+L+"×"+W+"m", dims:"长 "+L+" m · 宽 "+W+" m · 锁边毯面",
    sub:"迎宾红地毯整条铺地：毯面带细绒纹理、两边锁边、每 2 米一道浅拼缝。长度沿通道方向，前端朝观众。",
    specs:[["长度",L+" m（可调）"],["宽度",W+" m（可调）"],["厚度","约 18 mm（推算待确认）"],
      ["方向","长边沿 Z · 前端 +Z"],["调用","EB.hongDiTan · length / width"]],
    note:_eb15Note("毯厚和拼缝间距")};
}

/* ---- 罗马柱：方座 + 凹槽柱身 + 叶纹柱头/涡卷，height/color 可调 ---- */
function buildRomanColumn(height,colorKey){
  var H=Math.max(0.8,Math.min(3.2,height||1.5)), g=new THREE.Group();
  var c=_eb15Color(colorKey,"white");
  var stone=new THREE.MeshStandardMaterial({color:c,roughness:colorKey==="gold"?0.3:0.58,
    metalness:colorKey==="gold"?0.55:0.02});
  var shade=new THREE.MeshStandardMaterial({
    color:new THREE.Color(c).offsetHSL(0,0,-0.07),roughness:0.62,metalness:0.02});
  rbox(g,0.50,0.075,0.50,0.008,stone,0,0.038,0);
  rbox(g,0.44,0.055,0.44,0.006,shade,0,0.102,0);
  _eb15Lathe(g,[[0.215,0],[0.215,0.025],[0.185,0.045],[0.205,0.075],[0.180,0.105],[0.172,0.13]],
    stone,0,0.13,0,56);
  var shaftBottom=0.26, shaftTop=H-0.30, shaftH=shaftTop-shaftBottom;
  var shaftGeo=new THREE.CylinderGeometry(0.157,0.178,shaftH,128,1,false);
  var pos=shaftGeo.attributes.position;
  for(var i=0;i<pos.count;i++){
    var x=pos.getX(i), z=pos.getZ(i), r=Math.hypot(x,z);
    if(r>0.01){
      var a=Math.atan2(x,z), k=1-0.048*(0.5+0.5*Math.cos(a*16));
      pos.setX(i,x*k); pos.setZ(i,z*k);
    }
  }
  shaftGeo.computeVertexNormals();
  put(g,shaftGeo,stone,0,shaftBottom+shaftH/2,0);
  _eb15Lathe(g,[[0.168,0],[0.190,0.025],[0.172,0.055],[0.190,0.10],[0.225,0.16],[0.235,0.19]],
    stone,0,shaftTop,0,56);
  for(var l=0;l<12;l++){                         /* 柱头叶纹 */
    var holder=new THREE.Group(); holder.rotation.y=l/12*Math.PI*2; g.add(holder);
    var leaf=put(holder,new THREE.ConeGeometry(0.035,0.17,10),shade,0,shaftTop+0.105,0.185);
    leaf.scale.z=0.45; leaf.rotation.x=0.34;
  }
  [-1,1].forEach(function(sz){ [-1,1].forEach(function(sx){   /* 前后涡卷 */
    var volute=put(g,new THREE.TorusGeometry(0.052,0.017,10,32,4.7),stone,
      sx*0.165,H-0.115,sz*0.195);
    volute.rotation.z=sx>0?0.4:2.3;
    put(g,new THREE.SphereGeometry(0.020,14,10),shade,sx*0.165,H-0.115,sz*0.205);
  });});
  rbox(g,0.48,0.055,0.48,0.006,shade,0,H-0.055,0);
  rbox(g,0.52,0.045,0.52,0.006,stone,0,H-0.023,0);
  dim(g,V(-0.26,0.02,0.52),V(0.26,0.02,0.52),"柱顶 52",0.10,V(0,0.085,0));
  dim(g,V(0.52,0,0.05),V(0.52,H,0.05),"高 "+H+" m",0.10,V(0.085,0,0),V(0.05,0,0));
  return {group:g,target:V(0,H*0.52,0),dist:2.4+H*1.15,
    name:"罗马柱 · "+H+"m", dims:"高 "+H+" m · 柱顶 52 × 52 cm · 凹槽柱身",
    sub:"欧式罗马柱道具：方座、十六道凹槽收分柱身、叶纹柱头带涡卷，柱顶平整可放花艺或摆件。高度和颜色在下面切。",
    specs:[["高度",H+" m（可调）"],["柱顶","52×52 cm"],["柱身","16 道凹槽 · 上细下粗"],
      ["颜色","白 / 奶油 / 金 / 灰"],["调用","EB.luoMaZhu · height / color"]],
    note:_eb15Note("柱径、柱头款式和常用高度")};
}

/* ---- 气球链拱门：固定簇状排布，color 切整组配色 ---- */
function buildBalloonChain(colorKey){
  var g=new THREE.Group();
  var schemes={red:[0xc21d22,0xd9a527,0xf3e3c2,0x8e1420],
    blue:[0x1d4e9e,0x4d8fd1,0xd9ecff,0xc7ccd2],
    pink:[0xe85d9e,0xf3a6c4,0xfff0e6,0xd9a527],
    purple:[0x6d2fa0,0xb388e8,0xf1e6ff,0xe85d9e],
    gold:[0xd9a527,0xf2c94c,0xfff3d6,0xb9821e],
    mixed:[0xc21d22,0x1d4e9e,0xf0b51d,0x20a05a,0xe85d9e]};
  var palette=(typeof colorKey==="number")?[colorKey,0xf3e3c2,0xd9a527,colorKey]
    :(schemes[colorKey]||schemes.red);
  var mats=palette.map(function(c){
    return new THREE.MeshPhysicalMaterial({color:c,roughness:0.18,metalness:0,
      clearcoat:0.75,clearcoatRoughness:0.18}); });
  var R=1.36, cy=1.24, path=[];
  for(var y=0.28;y<cy;y+=0.175) path.push({x:-R,y:y,tx:0,ty:1});
  for(var i=0;i<=24;i++){
    var a=Math.PI-i/24*Math.PI;
    path.push({x:R*Math.cos(a),y:cy+R*Math.sin(a),tx:Math.sin(a),ty:-Math.cos(a)});
  }
  for(var y2=cy-0.175;y2>=0.26;y2-=0.175) path.push({x:R,y:y2,tx:0,ty:-1});
  var geo=new THREE.SphereGeometry(1,22,16), count=0;
  path.forEach(function(p,i){
    var nx=-p.ty, ny=p.tx;
    [[0,0,0.035,0.148],[-0.125,0.055,-0.085,0.116],[0.118,-0.045,-0.065,0.126],
     [0.018,0.132,0.105,0.096]].forEach(function(o,j){
      var sway=Math.sin(i*1.73+j*2.1)*0.018;
      var b=new THREE.Mesh(geo,mats[(i*2+j)%mats.length]);
      b.position.set(p.x+nx*(o[0]+sway)+p.tx*o[1],
        p.y+ny*(o[0]+sway)+p.ty*o[1],o[2]);
      b.scale.set(o[3],o[3]*1.13,o[3]*0.96);
      b.rotation.z=Math.sin(i*2.3+j)*0.35;
      b.castShadow=true; b.receiveShadow=true; g.add(b); count++;
    });
  });
  [-1,1].forEach(function(s){
    put(g,new THREE.CylinderGeometry(0.20,0.23,0.055,32),M.plastic2,s*R,0.028,-0.03);
    tube(g,V(s*R,0.05,-0.08),V(s*R,1.22,-0.10),0.011,M.steel,10);
  });
  dim(g,V(-1.66,0.02,0.62),V(1.66,0.02,0.62),"外宽约 3.3 m",0.14,V(0,0.11,0));
  dim(g,V(2.02,0,0.05),V(2.02,2.88,0.05),"高约 2.88",0.14,V(0.11,0,0),V(0.06,0,0));
  return {group:g,target:V(0,1.42,0),dist:6.4,
    name:"气球链拱门", dims:"外宽约 3.3 m · 高约 2.88 m · "+count+" 只气球",
    sub:"簇状气球链拱门：大小气球沿拱形骨架固定排布，两脚带配重底座。整组配色在下面切，摆入口和签到区。",
    specs:[["外宽 / 高","约 3.3 / 2.88 m（推算待确认）"],["气球",count+" 只 · 大小簇状"],
      ["骨架","两侧立杆 + 配重底座"],["配色","红金 / 蓝 / 粉 / 紫 / 金 / 彩色"],
      ["调用","EB.qiQiuLian · color"]],
    note:_eb15Note("拱门跨度、高度和气球大小")};
}

/* ---- 迎宾牌：圆底座立杆 + 金框空白牌面 ---- */
function buildWelcomeSign(texture){
  var g=new THREE.Group(), mats=_cerMats("red");
  _eb15Lathe(g,[[0.20,0],[0.20,0.018],[0.17,0.038],[0.075,0.062],[0.045,0.085]],
    mats.gold,0,0,0,48);
  put(g,new THREE.CylinderGeometry(0.018,0.018,1.08,24),mats.goldBright,0,0.60,-0.045);
  put(g,new THREE.CylinderGeometry(0.028,0.028,0.045,24),mats.gold,0,1.02,-0.045);
  var board=new THREE.Group();
  board.position.set(0,1.25,0); board.rotation.x=-0.055; g.add(board);
  rbox(board,0.66,0.92,0.030,0.010,mats.gold,0,0,-0.008);
  box(board,0.62,0.88,0.014,_eb15Mat(0x2b2e34,0.55,0.25),0,0,0.002);
  var face=put(board,new THREE.PlaneGeometry(0.58,0.84),_eb15Blank(texture),0,0,0.011);
  face.castShadow=false;
  [-1,1].forEach(function(s){
    box(board,0.055,0.018,0.018,mats.goldBright,s*0.24,0.465,0.004);
    tube(g,V(0,1.04,-0.045),V(s*0.20,1.02,-0.035),0.007,mats.gold,10);
  });
  dim(g,V(-0.31,0.02,0.48),V(0.31,0.02,0.48),"牌面 62",0.10,V(0,0.085,0));
  dim(g,V(0.56,0,0.05),V(0.56,1.72,0.05),"总高约 1.72",0.10,V(0.085,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.90,0),dist:3.4,
    name:"迎宾牌", dims:"牌面 62 × 88 cm · 总高约 1.72 m · 金框圆座",
    sub:"酒店和会场迎宾指示牌：金色圆底座立杆托着微仰牌面，金框包边，牌面留空无字、发图整张替换。",
    specs:[["牌面","62×88 cm · 空白待替换"],["总高","约 1.72 m（推算待确认）"],
      ["架体","金色立杆 + Ø40 cm 圆座"],["调用","EB.yingBinPai · texture"]],
    note:_eb15Note("牌面规格和金色/不锈钢款式")};
}

/* ---- 易拉宝：铝合金卷筒底座 + 空白画面 + 后撑杆 ---- */
function buildRollupBanner(texture){
  var g=new THREE.Group();
  var banner=cloth(0.80,2.00,texture||blankBannerTex,0.006);
  banner.position.set(0,1.085,0.018); g.add(banner);
  rbox(g,0.84,0.028,0.030,0.006,M.alu,0,2.098,0.012);       /* 顶夹杆 */
  [-1,1].forEach(function(s){ rbox(g,0.025,0.034,0.038,0.005,M.plastic,s*0.43,2.098,0.012); });
  /* 卷筒底座：银色铝型材 + 黑端盖 + 出画口 */
  rbox(g,0.86,0.085,0.185,0.025,M.alu,0,0.058,0);
  box(g,0.80,0.012,0.020,M.hole,0,0.103,0.018).castShadow=false;
  [-1,1].forEach(function(s){
    rbox(g,0.035,0.092,0.195,0.012,M.plastic,s*0.445,0.058,0);
    rbox(g,0.055,0.014,0.34,0.006,M.alu,s*0.34,0.008,0);    /* 旋转支脚 */
    [-1,1].forEach(function(sz){ cyl(g,0.018,0.010,M.rubber,s*0.34,0.005,sz*0.155,0,0,0,14); });
  });
  tube(g,V(0,0.09,-0.055),V(0,1.08,-0.075),0.009,M.alu,12); /* 后撑杆三节 */
  tube(g,V(0,1.08,-0.075),V(0,2.075,-0.018),0.0075,M.alu,12);
  [0.58,1.08,1.58].forEach(function(y){
    put(g,new THREE.CylinderGeometry(0.013,0.013,0.035,16),M.plastic2,0,y,-0.055-(y<1.1?0.012:0));
  });
  dim(g,V(-0.40,0.02,0.52),V(0.40,0.02,0.52),"画面宽 800",0.11,V(0,0.09,0));
  dim(g,V(-0.70,0.085,0),V(-0.70,2.085,0),"画面高 2000",0.11,V(0.09,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,1.06,0),dist:4.2,
    name:"易拉宝 · 80×200", dims:"画面 800 × 2000 mm · 铝合金卷筒底座",
    sub:"便携易拉宝：银色卷筒底座带黑端盖和旋转支脚，画面拉出由后撑杆顶住。画面留空无字，发图整张替换；点「背面」看撑杆。",
    specs:[["画面","800×2000 mm · 空白待替换"],["底座","铝合金卷筒 + 旋转支脚"],
      ["撑杆","后置三节杆"],["总高","约 2.12 m"],["调用","EB.yiLaBao · texture"]],
    note:_eb15Note("画面规格和底座宽窄款")};
}

/* ---- X展架：画面盖住四臂玻纤杆（杆被拉弯）+ 中心毂 + 后腿 ---- */
function buildXBannerStand(texture){
  var g=new THREE.Group(), cy=0.97;
  var banner=cloth(0.80,1.80,texture||blankBannerTex,0.005);
  banner.position.set(0,cy,0.018); g.add(banner);
  var hub=V(0,cy,-0.085);
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sy){
    /* 画面盖住4条棍：杆端收在画面四角鸡眼扣后面，不露头；
       棍子被画面拉弯：中段向后弓（作者2026-12-20改） */
    /* 下两根棍延长落地当前脚，不悬空（作者2026-12-20改） */
    var end=sy<0?V(sx*0.42,0.025,-0.03):V(sx*0.365,cy+sy*0.855,-0.012);
    var ctrl=V(sx*0.20,cy+sy*0.46,-0.155);
    var prev=hub.clone();
    for(var i=1;i<=14;i++){
      var t=i/14, a=hub.clone().lerp(ctrl,t), b=ctrl.clone().lerp(end,t);
      var pt=a.lerp(b,t);
      tube(g,prev,pt,0.0075,M.plastic2,10);
      prev=pt;
    }
    put(g,new THREE.SphereGeometry(0.013,12,8),M.rubber,end.x,end.y,end.z);
    put(g,new THREE.TorusGeometry(0.013,0.0035,8,20),M.chrome,
      sx*0.365,cy+sy*0.855,0.026).castShadow=false;               /* 鸡眼扣 */
  });});
  put(g,new THREE.CylinderGeometry(0.055,0.055,0.045,24),M.plastic,hub.x,hub.y,hub.z,Math.PI/2);
  tube(g,hub,V(0,0.025,-0.52),0.009,M.plastic2,12);                /* 后支撑腿 */
  tube(g,V(-0.16,0.018,-0.52),V(0.16,0.018,-0.52),0.009,M.plastic2,10);
  [-1,1].forEach(function(s){ put(g,new THREE.SphereGeometry(0.018,12,8),M.rubber,s*0.17,0.018,-0.52); });
  dim(g,V(-0.40,0.02,0.52),V(0.40,0.02,0.52),"画面宽 800",0.11,V(0,0.09,0));
  dim(g,V(-0.72,0.07,0),V(-0.72,1.87,0),"画面高 1800",0.11,V(0.09,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,0.96,-0.05),dist:4.1,
    name:"X展架 · 80×180", dims:"画面 800 × 1800 mm · 四臂 X 架",
    sub:"轻便 X 展架：画面盖住四根玻纤杆，杆端收在四角鸡眼扣后面不露头，棍子被画面拉得微微向后弯，下两根延长落地当前脚、后腿撑地，不悬空。画面留空无字，发图整张替换；点「背面」看 X 骨架。",
    specs:[["画面","800×1800 mm · 空白待替换"],["骨架","四臂玻纤杆 + 中心毂"],
      ["支撑","后腿 + 横脚"],["总高","约 2.0 m"],["调用","EB.xZhanJia · texture"]],
    note:_eb15Note("画面规格和杆件颜色")};
}

/* ---- 促销台：椭圆柜台 + 空白围挡画面 + 眉头牌 ---- */
function buildPromoCounter(texture,headerTexture){
  var g=new THREE.Group();
  var shell=_eb15Mat(0xd8dade,0.58,0.05), white=_eb15Mat(0xf7f7f4,0.34,0.02);
  var body=put(g,new THREE.CylinderGeometry(0.60,0.57,0.82,64),shell,0,0.47,0);
  body.scale.z=0.42;
  var wrap=put(g,new THREE.CylinderGeometry(0.607,0.577,0.72,64,1,true,-1.22,2.44),
    _eb15Blank(texture),0,0.47,0);
  wrap.scale.z=0.42; wrap.castShadow=false;
  var kick=put(g,new THREE.CylinderGeometry(0.585,0.585,0.072,64),M.plastic2,0,0.036,0);
  kick.scale.z=0.42;
  var top=put(g,new THREE.CylinderGeometry(0.66,0.66,0.038,64),white,0,0.905,0);
  top.scale.z=0.43;
  var lip=put(g,new THREE.TorusGeometry(0.66,0.008,8,72),M.alu,0,0.888,0,Math.PI/2);
  lip.scale.y=0.43;
  box(g,0.66,0.54,0.014,_eb15Mat(0x3a3e44,0.8,0),0,0.47,-0.205); /* 背面取物口 */
  box(g,0.60,0.018,0.10,shell,0,0.47,-0.175);                    /* 内层板 */
  [-1,1].forEach(function(s){
    tube(g,V(s*0.48,0.86,-0.13),V(s*0.48,1.98,-0.13),0.011,M.alu,14);
    put(g,new THREE.CylinderGeometry(0.026,0.032,0.035,20),M.plastic2,s*0.48,0.885,-0.13);
  });
  rbox(g,1.18,0.32,0.030,0.018,shell,0,1.94,-0.115);
  var header=put(g,new THREE.PlaneGeometry(1.10,0.25),_eb15Blank(headerTexture||texture),
    0,1.94,-0.097);
  header.castShadow=false;
  dim(g,V(-0.66,0.02,0.62),V(0.66,0.02,0.62),"台面宽 132",0.11,V(0,0.09,0));
  dim(g,V(0.94,0,0.05),V(0.94,2.10,0.05),"总高约 2.10",0.11,V(0.09,0,0),V(0.05,0,0));
  return {group:g,target:V(0,1.02,0),dist:4.0,
    name:"促销台 · 带眉头", dims:"台面 132 × 57 cm · 台高 92 cm · 总高约 2.10 m",
    sub:"商场路演促销台：椭圆柜台白台面，正面整幅围挡画面和顶部眉头牌都留空无字、发图替换，背面有取物口和层板。",
    specs:[["台面","132×57 cm · 高 92 cm"],["围挡","正面弧面 · 空白待替换"],
      ["眉头","110×25 cm · 空白待替换"],["总高","约 2.10 m（推算待确认）"],
      ["调用","EB.cuXiaoTai · texture / headerTexture"]],
    note:_eb15Note("台面尺寸、眉头高度和柜身款式")};
}

/* ---- 追光灯：三脚架 + 长镜筒 + 操作把手，光束跟全局效果开关 ---- */
function buildFollowSpot(on,beamLen,color){
  var g=new THREE.Group(), len=beamLen||4.2, col=color||0xffe2b8;
  /* 三脚架：中柱 + 三腿 + 拉撑 + 脚轮 */
  put(g,new THREE.CylinderGeometry(0.030,0.034,0.78,24),M.blackMetal,0,0.72,0);
  put(g,new THREE.CylinderGeometry(0.052,0.052,0.075,24),M.plastic2,0,1.08,0);
  put(g,new THREE.CylinderGeometry(0.022,0.022,0.20,20),M.steel,0,1.16,0);
  [[-0.50,0.35],[0.50,0.35],[0,-0.60]].forEach(function(p){
    tube(g,V(0,0.82,0),V(p[0],0.075,p[1]),0.016,M.blackMetal,12);
    tube(g,V(0,0.38,0),V(p[0]*0.62,0.34,p[1]*0.62),0.007,M.steel,8);
    var wheel=put(g,new THREE.CylinderGeometry(0.052,0.052,0.032,24),M.rubber,p[0],0.052,p[1]);
    wheel.rotation.z=Math.PI/2; wheel.rotation.y=Math.atan2(p[0],p[1]);
    box(g,0.035,0.075,0.060,M.steel,p[0],0.105,p[1]);
  });
  starKnob(g,0.075,1.08,0,1);
  /* U 形支架 */
  [-1,1].forEach(function(s){
    tube(g,V(s*0.035,1.20,0),V(s*0.20,1.24,0),0.014,M.blackMetal,12);
    tube(g,V(s*0.20,1.24,0),V(s*0.20,1.46,0),0.014,M.blackMetal,12);
    put(g,new THREE.CylinderGeometry(0.045,0.045,0.030,24),M.plastic2,s*0.205,1.46,0,0,0,Math.PI/2);
  });
  starKnob(g,0.25,1.46,0,1);
  /* 镜筒朝 +Z 微下俯 */
  var lamp=new THREE.Group(); lamp.position.set(0,1.46,0); lamp.rotation.x=0.105; g.add(lamp);
  put(lamp,new THREE.CylinderGeometry(0.150,0.165,0.34,36),M.plastic,0,0,-0.27,Math.PI/2);
  put(lamp,new THREE.CylinderGeometry(0.132,0.148,0.52,36),M.plastic2,0,0,0.10,Math.PI/2);
  put(lamp,new THREE.CylinderGeometry(0.162,0.138,0.16,36),M.plastic,0,0,0.42,Math.PI/2);
  [-0.08,0.08,0.24].forEach(function(z){
    put(lamp,new THREE.TorusGeometry(0.143,0.008,8,40),M.blackMetal,0,0,z);
  });
  for(var i=0;i<12;i++){                         /* 筒身散热孔 */
    var a=i/12*Math.PI*2;
    if(Math.sin(a)>-0.25) box(lamp,0.018,0.006,0.11,M.hole,
      Math.cos(a)*0.158,Math.sin(a)*0.158,-0.30,0,0,a).castShadow=false;
  }
  var lensOff=new THREE.MeshStandardMaterial({color:0x18222e,roughness:0.08,metalness:0.35});
  var lens=put(lamp,new THREE.CylinderGeometry(0.145,0.145,0.014,40),
    on===false?lensOff:new THREE.MeshBasicMaterial({color:col,toneMapped:false}),
    0,0,0.505,Math.PI/2);
  lens.castShadow=false;
  if(on!==false) _ebEffectMaterial(lens,lensOff);
  /* 色片框 + 瞄准器 + 后操作把手 */
  [-1,1].forEach(function(s){
    box(lamp,0.014,0.38,0.010,M.blackMetal,s*0.19,0,0.545);
    box(lamp,0.38,0.014,0.010,M.blackMetal,0,s*0.19,0.545);
    tube(lamp,V(s*0.13,-0.05,-0.42),V(s*0.19,-0.10,-0.70),0.011,M.steel,10);
    tube(lamp,V(s*0.19,-0.10,-0.70),V(s*0.19,-0.10,-0.84),0.016,M.rubber,12);
  });
  tube(lamp,V(0,0.17,-0.34),V(0,0.20,0.34),0.006,M.steel,8);
  put(lamp,new THREE.TorusGeometry(0.028,0.005,8,24),M.blackMetal,0,0.205,0.36);
  rbox(lamp,0.16,0.07,0.20,0.012,M.plastic2,0,0.175,-0.24); /* 顶部提手座 */
  tube(lamp,V(-0.07,0.21,-0.24),V(-0.07,0.27,-0.24),0.009,M.steel,8);
  tube(lamp,V(0.07,0.21,-0.24),V(0.07,0.27,-0.24),0.009,M.steel,8);
  tube(lamp,V(-0.07,0.27,-0.24),V(0.07,0.27,-0.24),0.011,M.rubber,10);
  cable(g,[V(0.10,1.34,-0.42),V(0.28,0.92,-0.52),V(0.18,0.42,-0.38),V(0.48,0.035,-0.62)],0.008);
  if(on!==false){
    lightCone(lamp,0.54,len,0.52,col,0.15);
    var glow=glowSprite(col,0.62); glow.position.set(0,0,0.56); lamp.add(glow);
  }
  dim(g,V(-0.50,0.02,0.78),V(0.50,0.02,0.78),"脚距约 100",0.11,V(0,0.09,0));
  dim(g,V(-0.78,0,0.05),V(-0.78,1.46,0.05),"镜筒中高 146",0.11,V(0.09,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,1.08,on===false?0:1.05),dist:on===false?3.6:6.8,
    name:"追光灯"+(on===false?" · 关灯":""), dims:"镜筒长约 95 cm · 三脚架 · 中高约 1.46 m",
    sub:"人工追光灯：带脚轮三脚架、U 形支架、长镜筒带色片框和瞄准器，后面双把手由灯光师摇着跟人。暖白光束朝舞台，效果开关一键关光只看机器。",
    specs:[["镜筒","长约 95 cm · Ø约 30 cm"],["支架","三脚架 + 脚轮 + U 形架"],
      ["中高","约 1.46 m（推算待确认）"],["光束","暖白 · 跟效果开关"],
      ["调用","EB.zhuiGuangDeng · on / beamLen"]],
    note:_eb15Note("镜筒长度、支架高度和功率款式")};
}

/* ---- 话筒架：三脚架 + 斜杆 + 动圈话筒 + 线缆 ---- */
function buildMicStand(){
  var g=new THREE.Group();
  [[-0.34,0.20],[0.34,0.20],[0,-0.40]].forEach(function(p){
    tube(g,V(0,0.24,0),V(p[0],0.025,p[1]),0.011,M.blackMetal,12);
    tube(g,V(p[0]*0.82,0.055,p[1]*0.82),V(p[0]*1.08,0.018,p[1]*1.08),0.016,M.rubber,10);
  });
  put(g,new THREE.CylinderGeometry(0.038,0.045,0.09,24),M.plastic2,0,0.25,0);
  put(g,new THREE.CylinderGeometry(0.016,0.016,0.78,20),M.blackMetal,0,0.66,0);
  put(g,new THREE.CylinderGeometry(0.024,0.024,0.075,20),M.plastic2,0,1.05,0);
  put(g,new THREE.CylinderGeometry(0.0125,0.0125,0.42,18),M.blackMetal,0,1.27,0);
  starKnob(g,0.055,1.05,0,1);
  /* 斜杆枢纽 + 前伸杆 + 后配重 */
  put(g,new THREE.CylinderGeometry(0.045,0.045,0.055,24),M.plastic2,0,1.47,0,0,0,Math.PI/2);
  starKnob(g,0.085,1.47,0,1);
  tube(g,V(0,1.47,-0.24),V(0,1.72,0.62),0.0105,M.blackMetal,14);
  put(g,new THREE.CylinderGeometry(0.028,0.028,0.13,20),M.plastic,0,1.425,-0.285,1.28);
  /* 话筒夹 + 动圈话筒，话筒头朝 +Z 歌手面 */
  var mic=new THREE.Group(); mic.position.set(0,1.72,0.62); mic.rotation.x=1.02; g.add(mic);
  put(mic,new THREE.TorusGeometry(0.030,0.007,8,28,4.4),M.plastic,0,-0.025,0,Math.PI/2,0,0.6);
  put(mic,new THREE.CylinderGeometry(0.021,0.024,0.165,28),M.plastic2,0,0.010,0);
  put(mic,new THREE.CylinderGeometry(0.025,0.025,0.018,28),M.steel,0,0.096,0);
  var head=put(mic,new THREE.SphereGeometry(0.040,28,20),
    _eb15Mat(0x3d4249,0.72,0.35),0,0.145,0);
  head.scale.y=1.18;
  put(mic,new THREE.CylinderGeometry(0.012,0.012,0.035,16),M.blackMetal,0,-0.088,0);
  cable(g,[V(0,1.675,0.545),V(0.07,1.42,0.30),V(0.045,1.02,0.06),
    V(0.10,0.48,-0.05),V(0.38,0.025,-0.28),V(0.62,0.018,-0.08)],0.0055);
  dim(g,V(-0.37,0.02,0.72),V(0.37,0.02,0.72),"三脚约 74",0.10,V(0,0.085,0));
  dim(g,V(-0.62,0,0.10),V(-0.62,1.86,0.10),"话筒高约 186",0.10,V(0.085,0,0),V(-0.05,0,0));
  return {group:g,target:V(0,0.94,0.10),dist:3.3,
    name:"话筒架 · 斜杆式", dims:"话筒高约 1.86 m · 三脚架 + 斜杆",
    sub:"舞台斜杆话筒架：折叠三脚架、升降立杆、斜杆带后配重，动圈话筒夹在杆头，线缆顺杆垂到地面。",
    specs:[["高度","话筒约 1.86 m（可升降）"],["斜杆","前伸约 62 cm + 后配重"],
      ["话筒","动圈式 · 网头"],["架体","黑色三脚架"],["调用","EB.huaTongJia"]],
    note:_eb15Note("升降范围和斜杆长度")};
}

/* ---- 吧桌吧椅：圆高桌 + 两把气压升降吧椅 ---- */
function buildBarSet(colorKey){
  var g=new THREE.Group(), seatC=_eb15Color(colorKey,"red");
  var seatMat=new THREE.MeshPhysicalMaterial({color:seatC,roughness:0.42,metalness:0,
    clearcoat:0.35,clearcoatRoughness:0.35});
  /* 圆吧桌 */
  put(g,new THREE.CylinderGeometry(0.30,0.32,0.028,48),M.chrome,0,0.015,0);
  put(g,new THREE.CylinderGeometry(0.035,0.035,0.98,28),M.chrome,0,0.53,0);
  put(g,new THREE.CylinderGeometry(0.20,0.13,0.045,40),M.steel,0,1.005,0);
  put(g,new THREE.CylinderGeometry(0.375,0.375,0.035,64),_eb15Mat(0xf7f7f4,0.28,0.02),0,1.045,0);
  put(g,new THREE.TorusGeometry(0.375,0.009,8,72),M.chrome,0,1.028,0,Math.PI/2);
  function stool(){
    var s=new THREE.Group();
    put(s,new THREE.CylinderGeometry(0.225,0.24,0.026,44),M.chrome,0,0.014,0);
    put(s,new THREE.CylinderGeometry(0.026,0.026,0.58,24),M.chrome,0,0.32,0);
    put(s,new THREE.TorusGeometry(0.205,0.010,8,48),M.chrome,0,0.24,0,Math.PI/2);
    [-1,1].forEach(function(q){ tube(s,V(0,0.24,0),V(q*0.20,0.24,0),0.007,M.chrome,8); });
    put(s,new THREE.CylinderGeometry(0.040,0.040,0.16,24),M.steel,0,0.66,0);
    box(s,0.24,0.025,0.24,M.blackMetal,0,0.745,0);
    tube(s,V(0.10,0.735,0.05),V(0.22,0.715,0.08),0.006,M.steel,8); /* 升降杆 */
    put(s,new THREE.SphereGeometry(0.016,14,10),M.plastic,0.23,0.713,0.082);
    rbox(s,0.46,0.085,0.44,0.035,seatMat,0,0.80,0.015);
    [-1,1].forEach(function(q){
      tube(s,V(q*0.16,0.76,-0.17),V(q*0.16,0.98,-0.225),0.010,M.chrome,10);
    });
    var back=rbox(s,0.44,0.30,0.075,0.035,seatMat,0,1.055,-0.235);
    back.rotation.x=-0.09;
    return s;
  }
  [-1,1].forEach(function(s){
    var st=stool();
    st.position.set(s*0.80,0,0.08);
    st.rotation.y=s<0?Math.PI/2:-Math.PI/2;      /* 两椅面朝桌心 */
    g.add(st);
  });
  dim(g,V(-0.375,0.02,0.72),V(0.375,0.02,0.72),"桌面 Ø75",0.10,V(0,0.085,0));
  dim(g,V(1.34,0,0.05),V(1.34,1.21,0.05),"椅背高约 121",0.10,V(0.085,0,0),V(0.05,0,0));
  return {group:g,target:V(0,0.62,0),dist:3.8,
    name:"吧桌吧椅 · 一桌两椅", dims:"桌面 Ø75 cm · 桌高 106 cm · 两把升降吧椅",
    sub:"酒会和洽谈区高脚组合：白圆台面铬色独脚吧桌，两把带靠背气压升降吧椅带脚踏圈。椅面颜色在下面切。",
    specs:[["吧桌","Ø75 cm · 高 106 cm"],["吧椅","座高约 80 cm · 气压升降"],
      ["材质","铬色钢架 + 皮面椅"],["组合","一桌两椅（推算待确认）"],
      ["调用","EB.baZhuoBaYi · color"]],
    note:_eb15Note("桌面直径、椅型和座高")};
}

/* ---- 遮阳伞：八骨伞面 + 顶透气帽 + 摇柄 + 注水底座 ---- */
function buildParasol(colorKey){
  var g=new THREE.Group(), c=_eb15Color(colorKey,"red");
  var fabric=new THREE.MeshStandardMaterial({color:c,roughness:0.78,metalness:0,
    side:THREE.DoubleSide});
  var fabricDark=new THREE.MeshStandardMaterial({
    color:new THREE.Color(c).offsetHSL(0,0.02,-0.07),roughness:0.82,metalness:0,
    side:THREE.DoubleSide});
  /* 注水底座 + 铝中柱 + 摇柄 */
  _eb15Lathe(g,[[0.29,0],[0.29,0.035],[0.25,0.085],[0.13,0.12],[0.065,0.14]],
    _eb15Mat(0x34383f,0.72,0.05),0,0,0,48);
  put(g,new THREE.CylinderGeometry(0.045,0.045,0.025,24),M.orange,0.17,0.105,0.10);
  put(g,new THREE.CylinderGeometry(0.043,0.048,0.22,24),M.blackMetal,0,0.20,0);
  put(g,new THREE.CylinderGeometry(0.021,0.021,2.34,24),M.alu,0,1.34,0);
  rbox(g,0.075,0.16,0.065,0.012,M.plastic2,0,1.08,0.025);
  tube(g,V(0.035,1.08,0.055),V(0.14,1.08,0.075),0.008,M.steel,10);
  tube(g,V(0.14,1.08,0.075),V(0.14,0.96,0.075),0.008,M.steel,10);
  tube(g,V(0.14,0.96,0.075),V(0.14,0.96,0.16),0.014,M.rubber,12);
  function canopyPoint(a,v,R,topY,drop){
    var scallop=0.5-0.5*Math.cos(a*8);
    var r=R*v*(1-0.028*Math.pow(v,6)*scallop);
    return [Math.sin(a)*r,
      topY-drop*Math.pow(v,1.35)+0.075*Math.pow(v,8)*scallop*(R/1.45),
      Math.cos(a)*r];
  }
  _cerMesh(g,_cerGrid(128,14,function(u,v){
    return canopyPoint(u*Math.PI*2,v,1.45,2.50,0.43); }),fabric);
  _cerMesh(g,_cerGrid(128,4,function(u,v){          /* 波浪伞裙 */
    var a=u*Math.PI*2, p=canopyPoint(a,1,1.45,2.50,0.43);
    var scallop=0.5-0.5*Math.cos(a*8);
    return [p[0],p[1]-0.125*v+0.028*v*scallop,p[2]];
  }),fabricDark);
  _cerMesh(g,_cerGrid(96,8,function(u,v){           /* 顶透气帽 */
    return canopyPoint(u*Math.PI*2,v,0.39,2.625,0.115); }),fabric);
  put(g,new THREE.CylinderGeometry(0.055,0.065,0.075,24),M.plastic2,0,2.43,0);
  put(g,new THREE.CylinderGeometry(0.048,0.055,0.09,24),M.plastic2,0,1.84,0);
  put(g,new THREE.SphereGeometry(0.035,20,14),_cerMats("red").gold,0,2.665,0);
  for(var i=0;i<8;i++){
    var a=i/8*Math.PI*2, dx=Math.sin(a), dz=Math.cos(a);
    tube(g,V(dx*0.045,2.435,dz*0.045),V(dx*1.435,2.055,dz*1.435),0.0085,M.alu,10);
    tube(g,V(dx*0.045,1.86,dz*0.045),V(dx*0.74,2.235,dz*0.74),0.0065,M.alu,8);
    put(g,new THREE.SphereGeometry(0.016,12,8),M.plastic2,dx*1.45,2.045,dz*1.45);
  }
  dim(g,V(-1.45,0.02,1.72),V(1.45,0.02,1.72),"伞面 Ø2.9 m",0.15,V(0,0.12,0));
  dim(g,V(1.82,0,0.05),V(1.82,2.70,0.05),"总高约 2.70",0.15,V(0.12,0,0),V(0.06,0,0));
  return {group:g,target:V(0,1.38,0),dist:6.2,
    name:"遮阳伞 · Ø2.9m", dims:"伞面 Ø2.9 m · 总高约 2.70 m · 八骨",
    sub:"户外中柱遮阳伞：八骨波浪伞裙、顶透气帽、铝中柱带摇柄，圆注水底座压稳。伞面颜色在下面切。",
    specs:[["伞面","Ø2.9 m · 八骨"],["总高","约 2.70 m（推算待确认）"],
      ["伞下净高","约 1.95 m"],["底座","圆注水底座 Ø58 cm"],["调用","EB.zheYangSan · color"]],
    note:_eb15Note("伞径、底座款式和常用颜色")};
}



/* ---- 市集摊位：浅木 X 形支架 + 平顶篷布 + 背景布 + 前长条桌 ----
   2026-12-18 作者发参考图同意入库，造型出自 GPT 派活说明：
   2×1.2×2.2m，默认黄篷深蓝桌布（参考图一），stripe:true 换
   绿白条纹篷布绿桌布（参考图二）。前檐留空无字、文字后期加，
   背面背景布和桌布都垂到地面，正面朝 +Z。 */
function _eb15GridUV(nx,ny,fn){
  var pos=[],uv=[],idx=[];
  for(var j=0;j<=ny;j++) for(var i=0;i<=nx;i++){
    var p=fn(i/nx,j/ny); pos.push(p[0],p[1],p[2]); uv.push(i/nx,1-j/ny);
  }
  for(var j2=0;j2<ny;j2++) for(var i2=0;i2<nx;i2++){
    var a=j2*(nx+1)+i2,b=a+1,d=a+nx+1,e=d+1;
    idx.push(a,d,b, b,d,e);
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}
function buildMarketStall(colorKey,tableColorKey,stripe,back){
  var g=new THREE.Group();
  var canopyC=(colorKey==="yellow"||!colorKey)?0xe69a00:_eb15Color(colorKey,"yellow");
  var tableC=(tableColorKey===null||tableColorKey===undefined)
    ?(stripe?0x056b30:0x17233f):_eb15Color(tableColorKey,"blue");
  var wood=new THREE.MeshStandardMaterial({color:0xd8bd93,roughness:0.76,metalness:0});
  var woodDark=new THREE.MeshStandardMaterial({color:0xb99a6e,roughness:0.8,metalness:0});
  function fabricTex(base,isStripe){
    return makeTex(1024,256,function(c,w,h){
      if(isStripe){
        for(var i=0;i<16;i++){
          c.fillStyle=i%2?"#f7f7f1":"#056b30";
          c.fillRect(i*w/16,0,w/16+1,h);
        }
      }else{
        c.fillStyle="#"+new THREE.Color(base).getHexString(); c.fillRect(0,0,w,h);
      }
      c.globalAlpha=0.07; c.strokeStyle="#5c4a18"; c.lineWidth=1;
      for(var y=0;y<h;y+=5){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); }
      c.globalAlpha=0.05;
      for(var x=0;x<w;x+=5){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); }
      c.globalAlpha=1;
    });
  }
  var canopyMat=new THREE.MeshStandardMaterial({map:fabricTex(canopyC,stripe),
    roughness:0.82,metalness:0,side:THREE.DoubleSide});
  var backMat=new THREE.MeshStandardMaterial({
    map:fabricTex(stripe?0xf1f0e6:canopyC,false),roughness:0.88,metalness:0,
    side:THREE.DoubleSide});
  var tableMat=new THREE.MeshStandardMaterial({map:fabricTex(tableC,false),
    roughness:0.9,metalness:0,side:THREE.DoubleSide});
  /* 两侧浅木 X 架：交叉斜腿 + 顶梁/底梁/桌高横档 + 交叉点螺栓 */
  [-1,1].forEach(function(s){
    var x=s*0.98;
    squareBar(g,V(x,0.025,0.59),V(x,2.15,-0.50),0.046,wood);
    squareBar(g,V(x,0.025,-0.59),V(x,2.15,0.50),0.046,wood);
    squareBar(g,V(x,2.145,-0.58),V(x,2.145,0.58),0.042,wood);
    squareBar(g,V(x,0.075,-0.57),V(x,0.075,0.57),0.036,woodDark);
    squareBar(g,V(x,0.80,-0.20),V(x,0.80,0.55),0.034,woodDark);
    put(g,new THREE.CylinderGeometry(0.026,0.026,0.062,20),M.steel,
      x,1.09,0,0,0,Math.PI/2);
    [-1,1].forEach(function(sz){
      box(g,0.075,0.025,0.11,woodDark,x,0.014,sz*0.59);
    });
  });
  /* 前后顶横梁 + 篷下木椽 */
  [-0.52,0.52].forEach(function(z){
    squareBar(g,V(-0.99,2.145,z),V(0.99,2.145,z),0.040,wood);
  });
  [-0.72,-0.36,0,0.36,0.72].forEach(function(x){
    squareBar(g,V(x,2.125,-0.57),V(x,2.165,0.57),0.026,woodDark);
  });
  squareBar(g,V(-0.98,0.075,-0.57),V(0.98,0.075,-0.57),0.032,woodDark);
  /* 平顶篷布：前高后低微坡，布面轻微起伏；条纹沿前后方向 */
  _cerMesh(g,_eb15GridUV(40,14,function(u,v){
    var x=(u-0.5)*2.10, z=0.65-v*1.30;
    return [x,2.205-v*0.055+0.008*Math.sin(u*Math.PI*10)*Math.sin(v*Math.PI),z];
  }),canopyMat);
  /* 前檐留空（摊位名后期加）+ 两侧小檐，檐口轻波浪 */
  _cerMesh(g,_eb15GridUV(40,6,function(u,v){
    var x=(u-0.5)*2.10;
    return [x,2.205-0.245*v+0.010*Math.sin(u*Math.PI*16)*v,
      0.652+0.010*Math.sin(u*Math.PI*12)*v];
  }),canopyMat);
  [-1,1].forEach(function(s){
    _cerMesh(g,_eb15GridUV(18,5,function(u,v){
      var z=0.65-u*1.30;
      return [s*(1.052+0.006*Math.sin(u*Math.PI*8)*v),
        2.205-u*0.055-0.155*v+0.008*Math.sin(u*Math.PI*10)*v,z];
    }),canopyMat);
  });
  _cerMesh(g,_eb15GridUV(32,4,function(u,v){
    return [(u-0.5)*2.10,2.15-0.13*v,-0.652];
  }),canopyMat);
  /* 背面背景布垂地：竖褶越往下越明显 */
  if(back!==false) _cerMesh(g,_eb15GridUV(44,16,function(u,v){
    var x=(u-0.5)*1.94;
    return [x,2.12-2.09*v,
      -0.535+0.016*Math.sin(u*Math.PI*18)*(0.2+0.8*v)+0.010*v];
  }),backMat);
  /* 前面长条桌：桌布整幅垂地，正面竖褶、两侧包住，桌后留站人位 */
  rbox(g,1.88,0.045,0.65,0.012,tableMat,0,0.838,0.285);
  _cerMesh(g,_eb15GridUV(48,14,function(u,v){
    var x=(u-0.5)*1.86;
    return [x,0.845-0.815*v,
      0.602+0.014*Math.sin(u*Math.PI*22)*(0.25+0.75*v)+0.008*v];
  }),tableMat);
  [-1,1].forEach(function(s){
    _cerMesh(g,_eb15GridUV(18,12,function(u,v){
      var z=0.60-u*0.63;
      return [s*(0.932+0.010*Math.sin(u*Math.PI*9)*v),0.845-0.815*v,z];
    }),tableMat);
  });
  _cerMesh(g,_eb15GridUV(32,8,function(u,v){
    return [(u-0.5)*1.86,0.845-0.50*v,-0.032];
  }),tableMat);
  dim(g,V(-1.0,0.02,0.98),V(1.0,0.02,0.98),"宽 2.0 m",0.13,V(0,0.11,0));
  dim(g,V(1.38,0,0.10),V(1.38,2.20,0.10),"高 2.2 m",0.13,V(0.10,0,0),V(0.06,0,0));
  dim(g,V(-1.34,0.02,-0.60),V(-1.34,0.02,0.60),"深 1.2",0.13,V(0,0.11,0));
  return {group:g,target:V(0,1.08,0),dist:5.4,
    name:"市集摊位"+(stripe?" · 绿白条纹":" · 黄篷"),
    dims:"2.0 × 1.2 × 2.2 m · 浅木 X 架 · 前长条桌",
    sub:"市集木架摊位：两侧浅木 X 形支架，平顶篷布带留空前檐，背面背景布垂地，前面长条桌桌布整幅垂地、桌后留站人位。默认黄篷深蓝桌布，也可切绿白条纹款，摊位名后期加到前檐。",
    specs:[["尺寸","2.0×1.2×2.2 m"],["支架","浅木 X 形架 + 木椽"],
      ["篷布",stripe?"绿白条纹 · 前檐留空":"黄色 · 前檐留空"],
      ["背景布","背面垂地"],["长条桌","约 186×63 cm · 桌布垂地"],
      ["调用","EB.shiJiTanWei · color / tableColor / stripe"]],
    note:"<b>待确认：</b>2026-12-18 按参考图新增入库，总尺寸 2×1.2×2.2 米，木方粗细、桌深和前檐高度按图推算；本地摊位实际规格不同，告诉我再对。"};
}



/* ---- 人字顶帐篷：布面一体盖住骨架（2026-12-20作者发参考图改）----
   纯白篷布整张盖住：前后人字轮廓宽包边带、四腿布套、两侧檐口
   包边，看不见骨架和立柱；3×3m 边高2.0 顶高2.86，前后敞开。 */
function buildGableTent(colorKey){
  var g=new THREE.Group();
  var baseC=(colorKey==="cream"||!colorKey)?0xf4f4f2:_eb15Color(colorKey,"cream");
  var fabric=makeTex(1024,512,function(c,w,h){
    c.fillStyle="#"+new THREE.Color(baseC).getHexString(); c.fillRect(0,0,w,h);
    c.globalAlpha=0.05; c.strokeStyle="#9a9a96"; c.lineWidth=1;
    for(var y=0;y<h;y+=5){ c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); }
    c.globalAlpha=1;
  });
  var cloth=new THREE.MeshStandardMaterial({map:fabric,roughness:0.82,
    metalness:0,side:THREE.DoubleSide});
  var clothIn=new THREE.MeshStandardMaterial({
    color:new THREE.Color(baseC).multiplyScalar(0.88).getHex(),
    roughness:0.92,metalness:0,side:THREE.DoubleSide});
  var E=2.0, H=2.86, HW=1.58;              /* 边高/顶高/半宽含出檐 */
  /* 四腿布套：白色方套盖住立柱，脚部小底盘 */
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    rbox(g,0.13,E,0.13,0.03,cloth,sx*1.45,E/2,sz*1.45);
    cyl(g,0.085,0.012,M.galvDark,sx*1.45,0.007,sz*1.45,0,0,0,24);
  }); });
  /* 双坡篷面：平整盖住骨架，内侧浅灰 */
  [-1,1].forEach(function(s){
    var slopeFn=function(dy){ return function(u,v){
      return [s*u*HW, H-u*(H-E+0.06)+dy, (v-0.5)*3.24];
    }; };
    _cerMesh(g,_eb15GridUV(16,32,slopeFn(0)),cloth);
    _cerMesh(g,_eb15GridUV(16,32,slopeFn(-0.01)),clothIn);
    /* 两侧檐口包边带 */
    _cerMesh(g,_eb15GridUV(32,4,function(u,v){
      return [s*HW, E-0.02-0.26*v, (u-0.5)*3.24];
    }),cloth);
  });
  /* 屋脊压条 */
  _cerMesh(g,_eb15GridUV(6,32,function(u,v){
    var x=(u-0.5)*0.20;
    return [x,H+0.012-Math.abs(x)*0.55,(v-0.5)*3.25];
  }),cloth);
  /* 前后人字轮廓宽包边带：沿斜边一圈，盖住骨架 */
  [-1,1].forEach(function(sz){
    [-1,1].forEach(function(s){
      var peak=[0,H+0.02], corner=[s*HW,E-0.02];
      var dx=corner[0]-peak[0], dy=corner[1]-peak[1];
      var len=Math.hypot(dx,dy);
      var nx=-dy/len, ny=dx/len;           /* 指向内下方的法线 */
      if(ny>0){ nx=-nx; ny=-ny; }
      _cerMesh(g,_eb15GridUV(24,4,function(u,v){
        var px=peak[0]+dx*u, py=peak[1]+dy*u;
        return [px+nx*0.27*v, py+ny*0.27*v, sz*1.625];
      }),cloth);
    });
    /* 前后横梁包边带（檐口下沿） */
    _cerMesh(g,_eb15GridUV(32,4,function(u,v){
      return [(u-0.5)*3.16, E-0.02-0.24*v, sz*1.60];
    }),cloth);
  });
  dim(g,V(-1.5,0.02,2.05),V(1.5,0.02,2.05),"宽 3.0 m",0.15,V(0,0.12,0));
  dim(g,V(2.05,0,0.4),V(2.05,H,0.4),"顶高 2.86 m",0.15,V(0.12,0,0),V(0.07,0,0));
  dim(g,V(-2.05,0,1.45),V(-2.05,E,1.45),"边高 2.0",0.15,V(-0.12,0,0),V(0.07,0,0));
  return {group:g,target:V(0,1.38,0),dist:7.2,
    name:"人字顶帐篷 · 3×3m",
    dims:"3.0 × 3.0 m · 边高 2.0 · 顶高 2.86 m",
    sub:"纯白人字顶帐篷（按参考图改）：篷布一体盖住骨架，前后人字轮廓宽包边带、四腿白色布套、两侧檐口包边，看不见立柱和骨架；前后敞开，市集露营户外活动常用。",
    specs:[["尺寸","3.0×3.0 m"],["边高 / 顶高","2.0 / 2.86 m"],
      ["篷布","纯白一体 · 盖住骨架"],["立柱","四腿布套 · 看不见钢管"],
      ["前后","敞开 · 人字宽包边"],["调用","EB.renZiDingZhangPeng · color"]],
    note:"<b>待确认：</b>2026-12-20 按参考图改版：布面盖骨架+宽包边+腿布套。包边宽度、腿套粗细按图推算，本地实物不同告诉我再对。"};
}

/* ================================================================
   2026-12-18 作者同意入库八件（Muse 自己生成）：签到拍照墙、
   液晶电视移动支架、围挡、洽谈桌椅、激光灯、频闪灯、投影幕
   （含投影机支架）、调音台（含机柜）。画面一律留空无字、文字
   后期加；激光束/爆闪/投影光跟全局效果开关。尺寸按常见租赁款
   推算，规格表标待确认，作者给本地实际尺寸后改参数。
   ================================================================ */
function _eb8Note(text){
  return "<b>待确认：</b>2026-12-18 新增入库，"+text+"按常见租赁款推算；本地实际款式和尺寸不同，告诉我再对款。";
}
function _eb8Caster(g,x,z,ry,r){
  r=r||0.038;
  var c=new THREE.Group(); c.position.set(x,0,z); c.rotation.y=ry||0; g.add(c);
  cyl(c,0.011,0.035,M.steel,0,r*2+0.012,0,0,0,0,10);          /* 立轴 */
  [-1,1].forEach(function(s){ box(c,0.006,r*1.5,r*1.5,M.steel,s*0.019,r+0.012,0.012); });
  var w=cyl(c,r,0.026,M.rubber,0,r,0.016,0,0,Math.PI/2,20);   /* 轮 */
  cyl(c,r*0.42,0.030,M.galvDark,0,r,0.016,0,0,Math.PI/2,14);
  return c;
}

/* ---- 签到拍照墙：200 铁桁架 + 空白喷绘面 + 前置红地毯 ----
   复用 compBanner 的定版规矩（4 米以内无中立柱、喷绘满盖正面
   不露桁架、扎带只在背面、后斜撑+铁板+沙袋），画面默认米白
   空白，texture 传签到画面整张替换。 */
function buildPhotoWall(W,H,opts){
  opts=opts||{}; W=W||3; H=H||2.4;
  var g=compBanner(W,H,{color:opts.color!==undefined?opts.color:0xf1ede3,
    texture:opts.texture||null});
  if(opts.carpet!==false){
    var cw=W+0.3, cd=1.2;
    box(g,cw,0.012,cd,M.carpet,0,0.006,0.12+cd/2);            /* 拍照红地毯 */
    box(g,cw,0.014,0.03,M.carpetSide,0,0.007,0.12+cd-0.015); /* 前锁边 */
    [-1,1].forEach(function(s){ box(g,0.03,0.014,cd,M.carpetSide,s*(cw/2-0.015),0.007,0.12+cd/2); });
  }
  dim(g,V(-W/2,0.02,1.62),V(W/2,0.02,1.62),"宽 "+W+" m",0.2,V(0,0.15,0));
  dim(g,V(-W/2-0.65,0,0.1),V(-W/2-0.65,H,0.1),"高 "+H+" m",0.2,V(0.15,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,H/2,0),dist:Math.max(W*1.7+2.6,H*2.9),
    name:"签到拍照墙 "+W+"×"+H+"m", dims:"宽 "+W+" × 高 "+H+" m · 空白面",
    sub:"200 铁桁架加喷绘布的签到拍照墙：画面满盖正面、两边不露桁架，默认米白空白无字，签到画面后期整张贴上；前面一块红地毯站人拍照，背面后斜撑、铁板、沙袋齐全。点「背面」看架子。",
    specs:[["尺寸",W+"×"+H+" m（推算待确认，w/h 可调）"],["桁架","200×200 铁桁架 · 4 米以内无中立柱"],
      ["画面","空白无字 · texture 传图替换"],["地毯","红地毯 "+(W+0.3).toFixed(1)+"×1.2 m（carpet:false 不要）"],
      ["支撑","后斜撑 + 铁板 + 沙袋"],["调用","EB.qianDaoPaiZhaoQiang · w / h / texture / carpet"]],
    note:_eb8Note("默认 3×2.4m ")};
}

/* ---- 液晶电视移动支架：55 寸电视 + 双立柱推车架带轮 ---- */
var _eb8TvSizes={55:[1.23,0.71],65:[1.45,0.83],75:[1.67,0.96]};
function buildTvStand(inch,texture){
  inch=_eb8TvSizes[inch]?inch:55;
  var s=_eb8TvSizes[inch], TW=s[0], TH=s[1], g=new THREE.Group();
  var cy=1.36;                                                 /* 屏中心高 */
  /* 推车架：双立柱 + 前后底脚 + 四只万向轮 + 设备托盘 */
  [-1,1].forEach(function(sd){
    box(g,0.055,1.52,0.035,M.blackMetal,sd*0.27,0.88,-0.075);  /* 立柱 */
    box(g,0.06,0.035,0.72,M.blackMetal,sd*0.27,0.115,0);       /* 底脚 */
    rbox(g,0.062,0.04,0.06,0.012,M.plastic,sd*0.27,0.115,0.36);
    rbox(g,0.062,0.04,0.06,0.012,M.plastic,sd*0.27,0.115,-0.36);
    _eb8Caster(g,sd*0.27,0.30,sd*0.2,0.042);
    _eb8Caster(g,sd*0.27,-0.30,-sd*0.15,0.042);
    box(g,0.04,0.30,0.025,M.iron,sd*0.20,cy,-0.045);           /* VESA 竖挂条 */
  });
  box(g,0.60,0.035,0.03,M.blackMetal,0,0.16,-0.075);           /* 下横杆 */
  box(g,0.66,0.045,0.028,M.iron,0,cy+0.10,-0.058);             /* 挂架横梁 */
  box(g,0.66,0.045,0.028,M.iron,0,cy-0.10,-0.058);
  var tray=box(g,0.52,0.018,0.32,M.blackMetal,0,0.52,0.02);    /* 设备托盘 */
  [-1,1].forEach(function(sd){
    box(g,0.02,0.05,0.32,M.blackMetal,sd*0.25,0.545,0.02);
    tube(g,V(sd*0.27,0.40,-0.07),V(sd*0.24,0.515,0.14),0.009,M.iron,8);
  });
  box(g,0.52,0.05,0.018,M.blackMetal,0,0.545,0.175);           /* 托盘前挡 */
  /* 电视本体：窄边框 + 空白深色屏 + 背部凸包 */
  rbox(g,TW,TH,0.045,0.012,M.plastic,0,cy,0);
  box(g,TW*0.52,TH*0.62,0.035,M.plastic2,0,cy-0.05,-0.038);
  var screenMat=texture
    ? new THREE.MeshStandardMaterial({map:texture,roughness:0.25,metalness:0})
    : new THREE.MeshStandardMaterial({roughness:0.16,metalness:0.1,
        map:makeTex(640,360,function(c,w,h){
          var gr=c.createLinearGradient(0,0,w,h);
          gr.addColorStop(0,"#1a2129"); gr.addColorStop(0.5,"#10141a"); gr.addColorStop(1,"#171d25");
          c.fillStyle=gr; c.fillRect(0,0,w,h);
          c.fillStyle="rgba(190,215,240,0.07)";                /* 玻璃斜反光，无内容 */
          c.beginPath(); c.moveTo(w*0.12,h); c.lineTo(w*0.46,0); c.lineTo(w*0.62,0); c.lineTo(w*0.30,h);
          c.closePath(); c.fill();
        })});
  var scr=put(g,new THREE.PlaneGeometry(TW-0.028,TH-0.028),screenMat,0,cy,0.024);
  scr.castShadow=false;
  cyl(g,0.004,0.006,new THREE.MeshStandardMaterial({color:0x330d0d,emissive:0x8f1414,emissiveIntensity:0.7}),
    TW/2-0.05,cy-TH/2+0.008,0.024,Math.PI/2,0,0,8);            /* 电源灯 */
  cable(g,[V(0.18,cy-0.18,-0.06),V(0.26,0.95,-0.10),V(0.24,0.55,-0.09),
    V(0.38,0.06,-0.22),V(0.66,0.012,-0.34)],0.007);
  dim(g,V(-TW/2,0.02,0.62),V(TW/2,0.02,0.62),"屏宽 "+Math.round(TW*100),0.13,V(0,0.11,0));
  dim(g,V(TW/2+0.42,0,0),V(TW/2+0.42,cy+TH/2,0),"高 "+(cy+TH/2).toFixed(2)+" m",0.13,V(0.1,0,0),V(0.06,0,0));
  return {group:g,target:V(0,0.92,0),dist:3.6+TW*0.9,
    name:"液晶电视支架 · "+inch+" 寸", dims:inch+" 寸屏 · 总高约 "+(cy+TH/2).toFixed(2)+" m",
    sub:inch+" 寸液晶电视挂双立柱移动推车架：前后底脚四只万向轮、中间设备托盘放播放盒、挂架横梁和 VESA 竖条都在背面。屏幕默认空白深色，内容后期贴图；签到处、候场区、展位导视直接推过去。",
    specs:[["电视",inch+" 寸 · 约 "+Math.round(TW*100)+"×"+Math.round(TH*100)+" cm（推算待确认）"],
      ["支架","双立柱推车架 + 设备托盘"],["脚轮","4 只万向轮"],
      ["屏中心高",cy+" m（推算待确认）"],["屏幕","空白 · texture 传图替换"],
      ["调用","EB.yeJingDianShiZhiJia · inch 55/65/75 / texture"]],
    note:_eb8Note("55 寸和支架高度 ")};
}

/* ---- 围挡：彩钢板 2×2m 一片连排，方管框 + 后三角撑 + 沙袋 ---- */
var _eb8HoardColors={blue:["蓝色",0x2c5f9e,"#2c5f9e"],grey:["灰色",0x9aa0a6,"#9aa0a6"],
  white:["白色",0xe8e9e6,"#e8e9e6"],green:["绿色",0x2e6b4f,"#2e6b4f"]};
function buildHoarding(count,colorKey){
  count=Math.max(1,Math.min(12,Math.round(count||3)));
  var ci=_eb8HoardColors[colorKey]||_eb8HoardColors.blue, g=new THREE.Group();
  var PW=2, PH=2, total=PW*count;
  var panelTex=makeTex(512,512,function(c,w,h){
    c.fillStyle=ci[2]; c.fillRect(0,0,w,h);
    var rib=w/10;                                              /* 竖向压型肋 */
    for(var i=0;i<10;i++){
      var x=i*rib, gr=c.createLinearGradient(x,0,x+rib,0);
      gr.addColorStop(0,"rgba(0,0,0,0.30)"); gr.addColorStop(0.22,"rgba(255,255,255,0.16)");
      gr.addColorStop(0.5,"rgba(255,255,255,0.02)"); gr.addColorStop(0.8,"rgba(0,0,0,0.10)");
      gr.addColorStop(1,"rgba(0,0,0,0.30)");
      c.fillStyle=gr; c.fillRect(x,0,rib+1,h);
    }
    noiseOver(c,w,h,900,["rgba(0,0,0,0.5)","rgba(255,255,255,0.6)"],0.10,2.2);
    c.fillStyle="rgba(20,24,30,0.55)";                         /* 自攻钉两排 */
    [0.06,0.5,0.94].forEach(function(v){
      for(var k=0;k<10;k++){ c.beginPath(); c.arc((k+0.5)*rib,h*v,3.2,0,7); c.fill(); }
    });
    var vg=c.createLinearGradient(0,h*0.86,0,h);               /* 底部沾灰 */
    vg.addColorStop(0,"rgba(40,38,34,0)"); vg.addColorStop(1,"rgba(40,38,34,0.28)");
    c.fillStyle=vg; c.fillRect(0,h*0.86,w,h*0.14);
  });
  var panelMat=new THREE.MeshStandardMaterial({map:panelTex,roughness:0.55,metalness:0.35});
  var backMat=new THREE.MeshStandardMaterial({color:0xb9bec4,roughness:0.5,metalness:0.5});
  for(var i=0;i<count;i++){
    var x=-total/2+PW/2+i*PW;
    var p=new THREE.Mesh(new THREE.BoxGeometry(PW-0.012,PH,0.012),
      [backMat,backMat,backMat,backMat,panelMat,backMat]);
    p.position.set(x,PH/2+0.03,0); p.castShadow=true; p.receiveShadow=true; g.add(p);
    box(g,PW-0.012,0.035,0.03,M.galvDark,x,PH+0.045,0);        /* 顶部包边 */
    /* 背面方管框：上下横杆 + 中竖杆 */
    [0.14,PH/2+0.03,PH-0.06].forEach(function(y){ box(g,PW-0.04,0.035,0.035,M.galv,x,y,-0.035); });
    box(g,0.035,PH-0.06,0.035,M.galv,x,PH/2+0.03,-0.035);
  }
  for(var j=0;j<=count;j++){                                   /* 接缝立柱 + 后三角撑 */
    var px=-total/2+j*PW;
    box(g,0.045,PH+0.06,0.045,M.galvDark,px,(PH+0.06)/2,-0.04);
    box(g,0.05,0.04,1.05,M.galvDark,px,0.02,-0.42);            /* 地面底杆 */
    tube(g,V(px,1.62,-0.06),V(px,0.05,-0.90),0.019,M.galv,10); /* 斜撑 */
    tube(g,V(px,0.75,-0.06),V(px,0.05,-0.58),0.015,M.galv,8);
    sandbag(g,px+0.05,0.10,-0.82,j%2?0.08:-0.05);
  }
  dim(g,V(-total/2,0.02,0.55),V(-total/2+PW,0.02,0.55),"一片 2 m",0.17,V(0,0.13,0));
  dim(g,V(total/2+0.55,0,0),V(total/2+0.55,PH+0.06,0),"高 2 m",0.17,V(0.12,0,0),V(0.06,0,0));
  g.userData.count=count;
  return {group:g,target:V(0,1.0,-0.2),dist:Math.max(5.4,total*1.25+3),
    name:"围挡 · "+count+" 片连排", dims:"一片 2×2 m · 共 "+total+" m",
    sub:"彩钢板围挡一片 2×2 米连排：正面竖向压型肋和自攻钉、顶部包边，背面方管框、接缝立柱、后三角斜撑压沙袋。活动外场围合、后台遮挡、施工分隔，片数和颜色下面调。",
    specs:[["单片","2×2 m 彩钢板（推算待确认）"],["连排",count+" 片 · 共 "+total+" m（count 可调）"],
      ["颜色",ci[0]+"（蓝/灰/白/绿）"],["结构","方管框 + 后三角撑 + 沙袋"],
      ["调用","EB.weiDang · count / color"]],
    note:_eb8Note("2×2m 一片 ")};
}

/* ---- 洽谈桌椅：Ø80 小圆桌 + 4 把洽谈椅 ---- */
function _eb8MeetingChair(colorKey){
  var g=new THREE.Group();
  var shell=new THREE.MeshStandardMaterial({
    color:colorKey==="black"?0x26282c:(colorKey==="grey"?0x8b9096:0xf2f0ea),
    roughness:0.42,metalness:0});
  var seat=rbox(g,0.45,0.045,0.43,0.02,shell,0,0.455,0.01);
  seat.rotation.x=0.045;
  var back=rbox(g,0.44,0.42,0.04,0.018,shell,0,0.72,-0.225);
  back.rotation.x=-0.13;
  [-1,1].forEach(function(s){                                  /* 靠背支片 */
    tube(g,V(s*0.16,0.46,-0.19),V(s*0.16,0.60,-0.235),0.011,M.chrome,10);
  });
  [[-0.20,0.19],[0.20,0.19],[-0.20,-0.18],[0.20,-0.18]].forEach(function(q){
    tube(g,V(q[0]*0.86,0.445,q[1]*0.86),V(q[0],0.015,q[1]),0.011,M.chrome,10);
    cyl(g,0.016,0.014,M.rubber,q[0],0.007,q[1],0,0,0,10);
  });
  [-1,1].forEach(function(s){ tube(g,V(s*0.205,0.16,0.185),V(s*0.205,0.16,-0.175),0.007,M.chrome,8); });
  return g;
}
function buildMeetingSet(colorKey){
  var g=new THREE.Group();
  var topMat=new THREE.MeshStandardMaterial({color:0xf4f2ec,roughness:0.32,metalness:0});
  cyl(g,0.40,0.026,topMat,0,0.74,0,0,0,0,48);                 /* Ø80 桌面 */
  cyl(g,0.40,0.008,M.galvDark,0,0.724,0,0,0,0,48);            /* 桌边封边 */
  cyl(g,0.028,0.68,M.chrome,0,0.38,0,0,0,0,20);               /* 中柱 */
  cyl(g,0.23,0.022,M.chrome,0,0.013,0,0,0,0,40);              /* 圆底盘 */
  cyl(g,0.10,0.03,M.galvDark,0,0.705,0,0,0,0,24);
  for(var i=0;i<4;i++){
    var a=Math.PI/4+i*Math.PI/2, ch=_eb8MeetingChair(colorKey);
    ch.position.set(Math.sin(a)*0.78,0,Math.cos(a)*0.78);
    ch.rotation.y=a+Math.PI;                                   /* 朝桌心 */
    g.add(ch);
  }
  dim(g,V(-0.40,0.86,0.55),V(0.40,0.86,0.55),"桌面 Ø80",0.12,V(0,0.09,0));
  return {group:g,target:V(0,0.5,0),dist:4.2,
    name:"洽谈桌椅 · 一桌四椅", dims:"Ø80 圆桌 · 占地约 Ø2.1 m",
    sub:"展位洽谈区标配：Ø80 白色小圆桌、镀铬中柱圆底盘，四把一体壳洽谈椅斜对围桌。椅色下面调，场景里成组复制摆洽谈区。",
    specs:[["圆桌","Ø80 cm · 高 75 cm（推算待确认）"],["洽谈椅","4 把 · "+(colorKey==="black"?"黑色":colorKey==="grey"?"灰色":"白色")+"壳 + 镀铬腿"],
      ["占地","约 Ø2.1 m"],["调用","EB.qiaTanZhuoYi · color white/black/grey"]],
    note:_eb8Note("Ø80 一桌四椅 ")};
}

/* ---- 激光灯：全彩激光机 + 扇面细光束（效果开关） ---- */
function buildLaser(on){
  var g=new THREE.Group();
  box(g,0.34,0.025,0.30,M.blackMetal,0,0.013,0);              /* 落地底板 */
  [-1,1].forEach(function(s){                                  /* U 形吊架立臂 */
    box(g,0.018,0.30,0.05,M.blackMetal,s*0.175,0.17,0);
    starKnob(g,s*0.20,0.30,0,s);
  });
  var body=new THREE.Group(); body.position.set(0,0.30,0);
  body.rotation.x=-0.30; g.add(body);                          /* 出光口抬头 */
  rbox(body,0.32,0.20,0.26,0.015,M.plastic,0,0,0);
  box(body,0.30,0.18,0.012,M.plastic2,0,0,0.132);             /* 前面板 */
  var win=box(body,0.075,0.055,0.010,
    new THREE.MeshStandardMaterial({color:0x0a1420,roughness:0.12,metalness:0.2}),0,0.025,0.140);
  [-1,1].forEach(function(s){
    ventSlots(body,s*0.162,-0.05,0,7,0.16,0);
    box(body,0.008,0.05,0.05,M.cabDark,s*0.162,0.055,-0.06);
  });
  fxHandle(body,0.16,0.105,0);                                 /* 顶部提手 */
  box(body,0.05,0.035,0.012,M.orange,0.10,-0.045,0.140);       /* 钥匙开关牌 */
  cyl(body,0.011,0.016,M.steel,0.10,-0.045,0.146,Math.PI/2,0,0,12);
  box(body,0.09,0.035,0.008,
    new THREE.MeshStandardMaterial({color:0x0d2c4a,emissive:0x1d6fd1,emissiveIntensity:0.8,roughness:0.3}),
    -0.06,0.04,-0.133);                                        /* 背面显示屏 */
  for(var b=0;b<4;b++) cyl(body,0.008,0.010,M.plastic2,0.03+b*0.03,0.04,-0.133,Math.PI/2,0,0,10);
  cable(g,[V(0.10,0.26,-0.14),V(0.30,0.05,-0.28),V(0.58,0.012,-0.20)],0.007);
  var tick=null;
  if(on!==false){
    var pivot=new THREE.Group(); pivot.position.set(0,0.025,0.145); body.add(pivot);
    var cols=[0xff2222,0xff8a00,0xffe600,0x22ff55,0x00e5ff,0x2266ff,0xaa33ff,0xff22aa,0xff2222];
    var beams=[];
    cols.forEach(function(col,i){
      var u=(i-(cols.length-1)/2)/((cols.length-1)/2);        /* -1..1 */
      var holder=new THREE.Group(); pivot.add(holder);
      var len=5.6-Math.abs(u)*0.7;
      [[0.0035,0.95],[0.009,0.16]].forEach(function(cfg){
        var m=new THREE.Mesh(new THREE.CylinderGeometry(cfg[0],cfg[0],len,6,1,true),
          new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:cfg[1],
            blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
        m.rotation.x=Math.PI/2; m.position.z=len/2; m.renderOrder=13;
        _ebMarkEffect(m); holder.add(m);
      });
      beams.push({h:holder,u:u});
    });
    var glow=glowSprite(0xffffff,0.30); glow.position.set(0,0,0.03); pivot.add(glow);
    tick=fxTick(function(t){
      pivot.rotation.y=Math.sin(t*0.9)*0.16;                   /* 左右扫 */
      pivot.rotation.x=Math.sin(t*0.63+1.2)*0.07;
      var spread=0.42+0.20*Math.sin(t*1.35);                   /* 扇面开合 */
      beams.forEach(function(q,i){
        q.h.rotation.y=q.u*spread;
        q.h.rotation.x=-Math.abs(q.u)*0.10+Math.sin(t*2.1+i)*0.018;
      });
    });
  }
  dim(g,V(-0.16,0.02,0.42),V(0.16,0.02,0.42),"机身 32",0.10,V(0,0.09,0));
  return {group:g,tick:tick,target:on!==false?V(0,1.15,1.5):V(0,0.24,0),
    dist:on!==false?8.6:2.0,
    name:"激光灯 · 全彩"+(on!==false?" · 出光中":""), dims:"机身约 32×20×26 cm",
    sub:"全彩动画激光机：黑色机箱、U 形吊架落地、出光窗口、钥匙开关、背面显示屏。开效果时红绿蓝等九条细光束成扇面扫动开合，是激光的细线感、不是光束灯的粗光柱；关效果只看机器。",
    specs:[["机身","约 32×20×26 cm（推算待确认）"],["激光","全彩 RGB · 扇面细束"],
      ["安装","U 形吊架 · 落地/挂架"],["效果","扇面扫动 · 跟效果开关"],
      ["调用","EB.jiGuangDeng · on"]],
    note:_eb8Note("机身尺寸和功率 ")};
}

/* ---- 频闪灯：LED 爆闪面板 + 吊架（爆闪跟效果开关） ---- */
function buildStrobe(on){
  var g=new THREE.Group();
  box(g,0.40,0.022,0.26,M.blackMetal,0,0.011,0);
  [-1,1].forEach(function(s){
    box(g,0.016,0.34,0.045,M.blackMetal,s*0.245,0.19,0);      /* 吊架立臂 */
    starKnob(g,s*0.27,0.34,0,s);
  });
  var head=new THREE.Group(); head.position.set(0,0.34,0);
  head.rotation.x=-0.10; g.add(head);
  rbox(head,0.46,0.25,0.10,0.014,M.plastic,0,0,0);
  [-1,1].forEach(function(s){ ventSlots(head,s*0.232,-0.06,0,8,0.06,0); });
  fxHandle(head,0.18,0.13,0);
  function faceTex(lit){
    return makeTex(512,256,function(c,w,h){
      c.fillStyle="#15171b"; c.fillRect(0,0,w,h);
      for(var r=0;r<3;r++){                                    /* 三排 LED 灯带 */
        var y=h*(0.20+r*0.30);
        c.fillStyle="#23262c"; c.fillRect(w*0.05,y-h*0.11,w*0.90,h*0.22);
        for(var i=0;i<24;i++){
          var x=w*0.075+i*(w*0.85/23);
          var gr=c.createRadialGradient(x,y,1,x,y,11);
          if(lit){ gr.addColorStop(0,"#ffffff"); gr.addColorStop(0.55,"#eaf2ff");
            gr.addColorStop(1,"rgba(190,215,255,0)"); }
          else { gr.addColorStop(0,"#4a5058"); gr.addColorStop(0.6,"#2c3036");
            gr.addColorStop(1,"rgba(30,33,38,0)"); }
          c.fillStyle=gr; c.beginPath(); c.arc(x,y,11,0,7); c.fill();
        }
      }
    });
  }
  var litMat=new THREE.MeshStandardMaterial({map:faceTex(true),emissive:0xffffff,
    emissiveMap:faceTex(true),emissiveIntensity:1.6,roughness:0.4});
  var face=put(head,new THREE.PlaneGeometry(0.425,0.215),
    on!==false?litMat:new THREE.MeshStandardMaterial({map:faceTex(false),roughness:0.4}),
    0,0,0.052);
  face.castShadow=false;
  if(on!==false)
    _ebEffectMaterial(face,new THREE.MeshStandardMaterial({map:faceTex(false),roughness:0.4}));
  box(head,0.08,0.032,0.008,
    new THREE.MeshStandardMaterial({color:0x2c0d0d,emissive:0xd11d1d,emissiveIntensity:0.8,roughness:0.3}),
    -0.12,0.05,-0.053);                                        /* 背面数码管 */
  cable(g,[V(0.14,0.30,-0.06),V(0.34,0.05,-0.24),V(0.62,0.012,-0.16)],0.007);
  var tick=null;
  if(on!==false){
    var glow=glowSprite(0xdfeaff,1.5); glow.position.set(0,0,0.16); head.add(glow);
    tick=fxTick(function(t){
      var cyc=t%1.8;                                           /* 爆闪一阵、停一阵 */
      var flash=cyc<0.7&&((t*10)%1<0.45);
      litMat.emissiveIntensity=flash?2.4:0.06;
      glow.material.opacity=flash?0.95:0;
      var sc=flash?1.7:1.2; glow.scale.set(sc,sc*0.72,1);
    });
  }
  dim(g,V(-0.23,0.02,0.40),V(0.23,0.02,0.40),"面板 46",0.10,V(0,0.09,0));
  return {group:g,tick:tick,target:V(0,0.34,0.1),dist:on!==false?3.4:2.0,
    name:"频闪灯 · LED 爆闪"+(on!==false?" · 爆闪中":""), dims:"面板约 46×25 cm",
    sub:"LED 频闪灯：长方形爆闪面板三排灯带、U 形吊架、顶部提手、背面数码管。开效果时一阵高频白光爆闪再停顿，蹦迪和高潮段用；关效果灯面回到未点亮的灰色灯珠。",
    specs:[["面板","约 46×25×10 cm（推算待确认）"],["灯带","3 排 LED 白光"],
      ["安装","U 形吊架 · 落地/挂架"],["效果","高频爆闪 · 跟效果开关"],
      ["调用","EB.pinShanDeng · on"]],
    note:_eb8Note("面板尺寸和功率 ")};
}

/* ---- 投影幕：快装折叠幕 + 投影机三脚支架（投影光跟开关） ---- */
var _eb8ScreenSizes={100:[2.21,1.24],120:[2.66,1.49],150:[3.32,1.87]};
function buildProjectorScreen(inch,opts){
  opts=opts||{}; inch=_eb8ScreenSizes[inch]?inch:120;
  var s=_eb8ScreenSizes[inch], SW=s[0], SH=s[1], g=new THREE.Group();
  var bottom=0.55, cy=bottom+SH/2+0.05, fw=SW+0.10, fh=SH+0.10;
  /* 快装幕：铝框 + 黑边 + 空白白幕 + 两只 T 脚 */
  var scrMat=opts.texture
    ? new THREE.MeshStandardMaterial({map:opts.texture,roughness:0.85,metalness:0})
    : new THREE.MeshStandardMaterial({color:0xf6f6f2,roughness:0.9,metalness:0});
  box(g,fw,fh,0.016,new THREE.MeshStandardMaterial({color:0x1c1e22,roughness:0.8}),0,cy,0);
  var scr=put(g,new THREE.PlaneGeometry(SW,SH),scrMat,0,cy,0.010); scr.castShadow=false;
  [-1,1].forEach(function(sd){
    box(g,0.035,fh+0.05,0.035,M.alu,sd*(fw/2+0.01),cy,-0.012);
    box(g,fw+0.09,0.035,0.035,M.alu,0,cy+sd*(fh/2+0.01),-0.012);
    box(g,0.05,0.05,0.05,M.plastic,sd*(fw/2+0.01),cy+fh/2+0.01,-0.012);  /* 转角锁扣 */
    box(g,0.05,0.05,0.05,M.plastic,sd*(fw/2+0.01),cy-fh/2-0.01,-0.012);
    var lx=sd*(fw/2-0.28);
    box(g,0.035,bottom+0.1,0.035,M.alu,lx,(bottom+0.1)/2,-0.03);         /* 支腿 */
    box(g,0.045,0.035,0.78,M.alu,lx,0.028,-0.03);                        /* T 脚 */
    [-1,1].forEach(function(sz){ rbox(g,0.05,0.04,0.07,0.01,M.rubber,lx,0.02,-0.03+sz*0.37); });
    tube(g,V(lx,0.10,-0.34),V(lx,bottom+0.35,-0.045),0.011,M.alu,8);     /* 后斜撑 */
  });
  for(var i=1;i<4;i++)                                                    /* 框后横撑 */
    box(g,0.025,fh-0.04,0.025,M.galvDark,-fw/2+i*fw/4,cy,-0.035);
  var throwZ=3.1;
  if(opts.projector!==false){
    var pj=new THREE.Group(); pj.position.set(0,0,throwZ); g.add(pj);
    for(var k=0;k<3;k++){                                                 /* 三脚支架 */
      var a=k*Math.PI*2/3+Math.PI/6;
      tube(pj,V(0,0.52,0),V(Math.sin(a)*0.42,0.02,Math.cos(a)*0.42),0.013,M.blackMetal,10);
      put(pj,new THREE.SphereGeometry(0.02,10,8),M.rubber,Math.sin(a)*0.42,0.018,Math.cos(a)*0.42);
      tube(pj,V(0,0.30,0),V(Math.sin(a)*0.26,0.30,Math.cos(a)*0.26),0.006,M.iron,6);
    }
    cyl(pj,0.017,0.85,M.blackMetal,0,0.72,0,0,0,0,14);                   /* 升降杆 */
    cyl(pj,0.028,0.06,M.plastic,0,0.52,0,0,0,0,14);
    box(pj,0.38,0.018,0.32,M.blackMetal,0,1.16,0);                       /* 托盘 */
    var bodyMat=new THREE.MeshStandardMaterial({color:0xd9dade,roughness:0.45,metalness:0.05});
    rbox(pj,0.33,0.115,0.27,0.02,bodyMat,0,1.23,0);                      /* 投影机 */
    box(pj,0.20,0.012,0.14,M.galvDark,0.02,1.292,0.02);                  /* 顶盖 */
    [-1,1].forEach(function(sd){ ventSlots(pj,sd*0.167,1.20,0.02,5,0.14,0); });
    cyl(pj,0.042,0.035,M.plastic,-0.085,1.235,-0.145,Math.PI/2,0,0,24);  /* 镜头筒 */
    var lens=cyl(pj,0.032,0.008,
      new THREE.MeshStandardMaterial({color:0x10233d,emissive:0x3d7bd1,emissiveIntensity:0.9,roughness:0.1}),
      -0.085,1.235,-0.163,Math.PI/2,0,0,24);
    cable(pj,[V(0.12,1.20,0.14),V(0.22,0.70,0.20),V(0.45,0.012,0.42)],0.007);
    if(opts.on!==false){
      /* 投影光锥：镜头细、到幕面散开，淡白跟效果开关 */
      var from=V(-0.085,1.235,throwZ-0.17), to=V(0,cy,0.02);
      var len=from.distanceTo(to);
      [[SH*0.50,0.030],[SH*0.35,0.045]].forEach(function(cfg){
        var cone=new THREE.Mesh(new THREE.ConeGeometry(cfg[0],len,28,1,true),
          new THREE.MeshBasicMaterial({color:0xcfe0ff,transparent:true,opacity:cfg[1],
            blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
        cone.position.copy(from).add(to).multiplyScalar(0.5);
        cone.quaternion.setFromUnitVectors(V(0,1,0),
          from.clone().sub(to).normalize());                             /* 锥尖朝镜头 */
        cone.renderOrder=11; _ebMarkEffect(cone); g.add(cone);
      });
      var gl=glowSprite(0xbfd4ff,0.34); gl.position.copy(from); g.add(gl);
    }
  }
  dim(g,V(-SW/2,bottom+fh+0.32,0.1),V(SW/2,bottom+fh+0.32,0.1),"幕面 "+SW.toFixed(2)+" m",0.17,V(0,0.12,0));
  return {group:g,target:V(0,1.15,0.9),dist:6.4+SW*0.9,
    name:"投影幕 · "+inch+" 寸快装幕", dims:inch+" 寸 16:9 · 幕面 "+SW.toFixed(2)+"×"+SH.toFixed(2)+" m",
    sub:inch+" 寸快装折叠投影幕：铝框黑边、空白白幕、两只 T 脚带后斜撑，前面三脚支架托投影机、淡白投影光打上幕面。画面默认留空，内容后期贴图；不要投影机传 projector:false。",
    specs:[["幕面",inch+" 寸 16:9 · "+SW.toFixed(2)+"×"+SH.toFixed(2)+" m"],
      ["幕架","快装铝框 + T 脚（下沿高约 0.55m，推算待确认）"],
      ["投影机","三脚支架 + 托盘 · 投距约 3.1m（推算待确认）"],
      ["画面","空白 · texture 传图替换"],["调用","EB.touYingMu · inch 100/120/150 / projector / on"]],
    note:_eb8Note("幕架下沿高度和投距 ")};
}

/* ---- 调音台：16 路调音台 + 航空箱 + 设备机柜 ---- */
function _eb8MixerTex(){
  return makeTex(1024,720,function(c,w,h){
    c.fillStyle="#2b2e34"; c.fillRect(0,0,w,h);
    var chW=w*0.72/16;
    var knobCols=["#c8ccd2","#3d7bd1","#3d7bd1","#2fa05a","#d1a03d","#c8ccd2"];
    for(var i=0;i<16;i++){
      var x=w*0.03+i*chW;
      c.fillStyle=i%2?"#30333a":"#2e3138"; c.fillRect(x+2,h*0.04,chW-4,h*0.92);
      c.fillStyle="#17191d"; c.beginPath(); c.arc(x+chW/2,h*0.09,11,0,7); c.fill();  /* 卡侬口 */
      c.fillStyle="#555b63"; c.beginPath(); c.arc(x+chW/2,h*0.09,6,0,7); c.fill();
      knobCols.forEach(function(col,r){                        /* 旋钮列 */
        var y=h*(0.18+r*0.075);
        c.fillStyle="#191b1f"; c.beginPath(); c.arc(x+chW/2,y,12,0,7); c.fill();
        c.fillStyle=col; c.beginPath(); c.arc(x+chW/2,y,8.5,0,7); c.fill();
        var a=((i*37+r*61)%100)/100*4.2-2.1;
        c.strokeStyle="#14161a"; c.lineWidth=3;
        c.beginPath(); c.moveTo(x+chW/2,y);
        c.lineTo(x+chW/2+Math.sin(a)*8,y-Math.cos(a)*8); c.stroke();
      });
      c.fillStyle=(i%5===0)?"#d13d3d":"#3a3e45";              /* 静音键 */
      c.fillRect(x+chW/2-9,h*0.66,18,10);
      c.fillStyle="#14161a"; c.fillRect(x+chW/2-2.5,h*0.72,5,h*0.22);  /* 推子槽 */
      c.strokeStyle="rgba(220,225,232,0.5)"; c.lineWidth=1.5;
      for(var t2=0;t2<=5;t2++){ var ty=h*0.72+t2*h*0.044;
        c.beginPath(); c.moveTo(x+chW/2-11,ty); c.lineTo(x+chW/2-6,ty); c.stroke(); }
      var fv=0.25+((i*53)%100)/100*0.62;
      c.fillStyle="#e8eaee"; c.fillRect(x+chW/2-13,h*0.72+fv*h*0.20,26,11);  /* 推子帽 */
      c.fillStyle="#c22a2a"; c.fillRect(x+chW/2-13,h*0.72+fv*h*0.20+4,26,3);
    }
    var mx=w*0.775;                                            /* 主控区 */
    c.fillStyle="#26292f"; c.fillRect(mx,h*0.04,w*0.20,h*0.92);
    for(var s2=0;s2<2;s2++){                                   /* 电平表 */
      for(var r2=0;r2<14;r2++){
        var lit=r2<9+(s2?1:0);
        c.fillStyle=!lit?"#1c1f24":(r2>11?"#e03a2a":(r2>8?"#e8b91d":"#2fce62"));
        c.fillRect(mx+w*0.035+s2*w*0.045,h*0.40-r2*h*0.022,w*0.032,h*0.014);
      }
    }
    c.fillStyle="#0d2c4a"; c.fillRect(mx+w*0.10,h*0.08,w*0.075,h*0.10);  /* 效果屏 */
    c.fillStyle="#5db2ff"; c.fillRect(mx+w*0.112,h*0.105,w*0.05,h*0.018);
    c.fillRect(mx+w*0.112,h*0.14,w*0.036,h*0.014);
    for(var k2=0;k2<6;k2++){
      var kx=mx+w*0.04+(k2%3)*w*0.06, ky=h*(0.50+Math.floor(k2/3)*0.09);
      c.fillStyle="#191b1f"; c.beginPath(); c.arc(kx,ky,13,0,7); c.fill();
      c.fillStyle="#c8ccd2"; c.beginPath(); c.arc(kx,ky,9,0,7); c.fill();
    }
    [-1,1].forEach(function(sd){                               /* 主推子 */
      var x2=mx+w*0.10+sd*w*0.035;
      c.fillStyle="#14161a"; c.fillRect(x2-2.5,h*0.72,5,h*0.22);
      c.fillStyle="#d13d3d"; c.fillRect(x2-14,h*0.80,28,12);
    });
  });
}
function _eb8RackTex(){
  return makeTex(640,800,function(c,w,h){
    c.fillStyle="#101216"; c.fillRect(0,0,w,h);
    var units=["power","wireless","wireless","eq","amp","amp"], uh=h/6.4;
    units.forEach(function(kind,i){
      var y=h*0.03+i*uh, hh=uh*0.9;
      c.fillStyle=["#23262c","#2a2d33","#2a2d33","#202329","#1b1e23","#1b1e23"][i];
      c.fillRect(w*0.07,y,w*0.86,hh);
      c.fillStyle="#3c4149";
      [[0.09,0.15],[0.09,0.85],[0.91,0.15],[0.91,0.85]].forEach(function(q){
        c.beginPath(); c.arc(w*q[0],y+hh*q[1],5,0,7); c.fill(); });
      if(kind==="power"){
        c.fillStyle="#d13d3d"; c.fillRect(w*0.80,y+hh*0.30,w*0.07,hh*0.4);
        c.fillStyle="#2c0d0d"; c.fillRect(w*0.14,y+hh*0.24,w*0.20,hh*0.52);
        c.fillStyle="#ff5a3c"; c.fillRect(w*0.17,y+hh*0.38,w*0.14,hh*0.2);
        for(var k=0;k<8;k++){ c.fillStyle=k<6?"#2fce62":"#33383f";
          c.beginPath(); c.arc(w*(0.42+k*0.045),y+hh*0.5,6,0,7); c.fill(); }
      }else if(kind==="wireless"){
        [-1,1].forEach(function(sd){
          var x=w*0.5+sd*w*0.20;
          c.fillStyle="#0d2c4a"; c.fillRect(x-w*0.11,y+hh*0.22,w*0.16,hh*0.56);
          c.fillStyle="#5db2ff"; c.fillRect(x-w*0.09,y+hh*0.34,w*0.11,hh*0.14);
          for(var k2=0;k2<5;k2++){ c.fillStyle=k2<4?"#2fce62":"#e8b91d";
            c.fillRect(x+w*0.07,y+hh*(0.72-k2*0.12),w*0.03,hh*0.07); }
        });
      }else if(kind==="eq"){
        for(var k3=0;k3<20;k3++){
          var x2=w*0.13+k3*w*0.039;
          c.fillStyle="#121419"; c.fillRect(x2-2,y+hh*0.14,4,hh*0.72);
          c.fillStyle="#e8eaee";
          c.fillRect(x2-8,y+hh*(0.2+((k3*41)%100)/100*0.55),16,8);
        }
      }else{
        for(var v=0;v<26;v++){ c.fillStyle="#0c0e11";
          c.fillRect(w*0.14+v*w*0.016,y+hh*0.18,w*0.008,hh*0.64); }  /* 散热格栅 */
        [-1,1].forEach(function(sd){
          var x3=w*0.72+sd*w*0.09;
          c.fillStyle="#14161a"; c.beginPath(); c.arc(x3,y+hh*0.5,20,0,7); c.fill();
          c.fillStyle="#454b54"; c.beginPath(); c.arc(x3,y+hh*0.5,14,0,7); c.fill();
          c.fillStyle="#2fce62"; c.beginPath(); c.arc(x3,y+hh*0.14,5,0,7); c.fill();
        });
      }
    });
  });
}
function buildMixerSet(){
  var g=new THREE.Group();
  var caseG=buildFlightCase(0.88,0.64,0.52,0.10,true);        /* 台下航空箱 */
  caseG.position.x=-0.28; g.add(caseG);
  var mx=new THREE.Group(); mx.position.set(-0.28,0.665,0.01);
  mx.rotation.x=0.10; g.add(mx);                               /* 面板朝操作者微斜 */
  rbox(mx,0.76,0.075,0.54,0.014,M.plastic,0,0,0);
  [-1,1].forEach(function(s){                                  /* 侧颊板 */
    rbox(mx,0.022,0.10,0.54,0.008,M.plastic2,s*0.39,0.008,0);
  });
  var panel=put(mx,new THREE.PlaneGeometry(0.72,0.50),
    new THREE.MeshStandardMaterial({map:_eb8MixerTex(),roughness:0.5,metalness:0.15}),
    0,0.040,0);
  panel.rotation.x=-Math.PI/2; panel.castShadow=false;
  box(mx,0.72,0.05,0.03,M.plastic2,0,0.02,-0.285);             /* 后挡 */
  /* 鹅颈小灯 */
  cable(mx,[V(0.32,0.04,-0.26),V(0.34,0.24,-0.28),V(0.28,0.33,-0.18)],0.006,M.blackMetal);
  var lampHead=rbox(mx,0.13,0.025,0.045,0.008,M.blackMetal,0.24,0.335,-0.14);
  lampHead.rotation.x=0.5;
  /* 设备机柜：航空箱壳 + 开口正面设备 */
  var rack=new THREE.Group(); rack.position.set(0.62,0,-0.02); g.add(rack);
  var RW=0.56,RH=0.78,RD=0.52,rb=0.10;
  box(rack,RW,RH,RD,flightCaseMat(),0,rb+RH/2,0);
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    box(rack,0.03,RH,0.03,M.alu,sx*RW/2,rb+RH/2,sz*RD/2);
    [rb+0.012,rb+RH-0.012].forEach(function(y){
      var b=put(rack,new THREE.SphereGeometry(0.04,16,12),M.chrome,sx*RW/2,y,sz*RD/2);
      b.scale.y=0.92;
    });
  });});
  [rb+0.015,rb+RH-0.015].forEach(function(y){
    [-1,1].forEach(function(sz){ box(rack,RW,0.03,0.03,M.alu,0,y,sz*RD/2); });
    [-1,1].forEach(function(sx){ box(rack,0.03,0.03,RD,M.alu,sx*RW/2,y,0); });
  });
  var units=put(rack,new THREE.PlaneGeometry(RW-0.07,RH-0.08),
    new THREE.MeshStandardMaterial({map:_eb8RackTex(),roughness:0.55,metalness:0.2}),
    0,rb+RH/2,RD/2+0.004);
  units.castShadow=false;
  [-1,1].forEach(function(sx){                                 /* 机柜前盖铝框 */
    box(rack,0.028,RH-0.02,0.02,M.alu,sx*(RW/2-0.018),rb+RH/2,RD/2+0.006);
  });
  caseHandle(rack,RW/2+0.004,rb+RH*0.55,0,Math.PI/2);
  flightCaster(rack,-RW/2+0.09,RD/2-0.08,0.3);
  flightCaster(rack, RW/2-0.09,RD/2-0.08,-0.2);
  flightCaster(rack,-RW/2+0.09,-RD/2+0.08,-0.12);
  flightCaster(rack, RW/2-0.09,-RD/2+0.08,0.25);
  cable(g,[V(0.05,0.66,-0.24),V(0.30,0.40,-0.34),V(0.48,0.55,-0.28)],0.009);  /* 台到机柜线 */
  cable(g,[V(-0.55,0.64,-0.26),V(-0.80,0.30,-0.40),V(-1.05,0.012,-0.30)],0.011);
  dim(g,V(-0.66,0.02,0.62),V(0.10,0.02,0.62),"调音台 76",0.11,V(0,0.09,0));
  return {group:g,target:V(0,0.55,0),dist:4.0,
    name:"调音台 + 设备机柜", dims:"16 路台 · 机柜约 56×88 cm",
    sub:"音控位一套：16 路调音台架在航空箱上，面板卡侬口、旋钮列、推子和电平表都画全，带鹅颈小灯；旁边设备机柜航空箱壳，电源时序器、无线话筒接收机、均衡器、功放一层层，台到机柜的线也连上了。",
    specs:[["调音台","16 路 · 约 76×54 cm（推算待确认）"],["台下","航空箱带轮"],
      ["机柜","约 56×52×88 cm 含轮（推算待确认）"],["设备","时序电源 / 无线接收 / 均衡 / 功放"],
      ["调用","EB.tiaoYinTai"]],
    note:_eb8Note("台子路数和机柜层数 ")};
}


/* ================================================================
   2026-12-18 作者同意入库：调光台（灯光控台），Muse 自己生成。
   双触摸屏 + 推杆排 + 编码器旋钮 + 航空箱底座，灯光师工位一件
   摆观众区后排/台侧。整体约 1×0.7×1m 按常见租赁双屏控台推算，
   规格表标待确认，本地实际款式尺寸不同改参数。屏幕是无字软件
   界面示意（灯具布局/颜色池+场记），不带任何品牌。
   ================================================================ */
var _ebConsoleFaderX=[];
for(var _ebCF=0;_ebCF<12;_ebCF++) _ebConsoleFaderX.push(-0.425+_ebCF*0.062);
function _ebConsolePanelTex(on){
  return makeTex(1504,864,function(c,w,h){
    var X=function(x){return (x+0.47)*1600;}, Y=function(z){return (z+0.27)*1600;};
    c.fillStyle="#23262c"; c.fillRect(0,0,w,h);
    noiseOver(c,w,h,1400,["#2a2e35","#1c1f24"],0.16,2);
    function plate(x0,z0,x1,z1){
      c.fillStyle="#282c33";
      c.fillRect(X(x0),Y(z0),X(x1)-X(x0),Y(z1)-Y(z0));
      c.strokeStyle="rgba(0,0,0,0.6)"; c.lineWidth=2;
      c.strokeRect(X(x0),Y(z0),X(x1)-X(x0),Y(z1)-Y(z0));
      c.strokeStyle="rgba(255,255,255,0.07)"; c.lineWidth=1.5;
      c.strokeRect(X(x0)+3,Y(z0)+3,X(x1)-X(x0)-6,Y(z1)-Y(z0)-6);
    }
    var litCols=["#e8a51d","#2fce62","#3d8bd1","#e8a51d","#35c4d8","#e03a2a"];
    function btn(x,z,bw,bh,seed,big){
      var px=X(x-bw/2), py=Y(z-bh/2), pw=bw*1600, ph=bh*1600;
      c.fillStyle="#101216"; c.fillRect(px-2,py-2,pw+4,ph+4);
      var r=((seed*73+19)%100)/100;
      var lit=on&&r<0.16;
      c.fillStyle=lit?litCols[seed%6]:"#2e323a"; c.fillRect(px,py,pw,ph);
      c.fillStyle=lit?"rgba(255,255,255,0.35)":"rgba(255,255,255,0.13)";
      c.fillRect(px,py,pw,3);                                  /* 键帽高光 */
      c.fillStyle="rgba(0,0,0,0.35)"; c.fillRect(px,py+ph-4,pw,4);
      c.fillStyle=lit?"rgba(10,12,16,0.75)":"rgba(205,213,224,0.62)";
      var lw=pw*(big?0.5:0.34+((seed*31)%40)/100);
      c.fillRect(px+(pw-lw)/2,py+ph*0.40,lw,4.5);              /* 键字示意，无真字 */
      if(on&&!lit&&r>0.62){                                    /* 状态灯点 */
        c.fillStyle=litCols[(seed+2)%6];
        c.beginPath(); c.arc(px+pw-8,py+8,3.6,0,7); c.fill();
      }
    }
    function lcd(x,z,bw,bh,seed,amber){
      var px=X(x-bw/2), py=Y(z-bh/2), pw=bw*1600, ph=bh*1600;
      c.fillStyle="#0a0c0f"; c.fillRect(px-3,py-3,pw+6,ph+6);
      c.fillStyle=on?"#0d2036":"#14171c"; c.fillRect(px,py,pw,ph);
      if(!on) return;
      c.fillStyle=amber?"#e8a51d":"#4fc3e8";
      c.fillRect(px+8,py+ph*0.22,pw*(0.3+((seed*41)%45)/100),5);
      c.globalAlpha=0.65;
      c.fillRect(px+8,py+ph*0.58,pw*(0.18+((seed*29)%35)/100),4.5);
      c.globalAlpha=1;
      c.fillStyle="#2fce62";
      c.fillRect(px+pw-14,py+ph*0.24,6,ph*0.5);
    }
    /* 编码器区：6 只编码器（3D 旋钮压在圆座上）+ 上方小屏 */
    plate(-0.465,-0.265,0.465,-0.148);
    for(var i=0;i<6;i++){
      var ex=-0.375+i*0.15;
      lcd(ex,-0.234,0.112,0.034,i*7+3,i===2);
      c.fillStyle="#191c21";
      c.beginPath(); c.arc(X(ex),Y(-0.180),0.031*1600,0,7); c.fill();
      c.strokeStyle="rgba(200,208,220,0.35)"; c.lineWidth=2;
      for(var t=0;t<=10;t++){                                  /* 编码器刻度 */
        var a=-2.35+t*0.47;
        c.beginPath();
        c.moveTo(X(ex)+Math.sin(a)*0.034*1600,Y(-0.180)-Math.cos(a)*0.034*1600);
        c.lineTo(X(ex)+Math.sin(a)*0.039*1600,Y(-0.180)-Math.cos(a)*0.039*1600);
        c.stroke();
      }
    }
    /* 指令键区 + GO 区 + 数字键盘 */
    plate(-0.465,-0.140,0.205,-0.008);
    plate(0.212,-0.140,0.292,-0.008);
    plate(0.299,-0.140,0.465,-0.008);
    var rows=[-0.118,-0.088,-0.058,-0.028];
    rows.forEach(function(z,r2){
      for(var k=0;k<13;k++) btn(-0.438+k*0.0515,z,0.043,0.022,r2*13+k+5);
      for(var k2=0;k2<4;k2++) btn(0.322+k2*0.0405,z,0.033,0.022,r2*4+k2+61);
    });
    btn(0.252,-0.120,0.062,0.024,97,true);                     /* GO 区上下小键，中间大 GO 是 3D */
    btn(0.252,-0.026,0.062,0.024,103,true);
    /* 推杆区：12 路回放 + 总控，条形小屏/推杆槽/刻度 */
    plate(-0.465,0.000,0.300,0.212);
    plate(0.307,0.000,0.465,0.212);
    function faderSlot(x,seed,amber){
      lcd(x,0.016,0.050,0.024,seed,amber);                     /* 条形小屏 */
      c.fillStyle="#0c0e11";
      c.fillRect(X(x)-3.5,Y(0.080),7,Y(0.188)-Y(0.080));       /* 推杆槽 */
      c.strokeStyle="rgba(205,213,224,0.5)"; c.lineWidth=1.8;
      for(var t2=0;t2<=5;t2++){
        var ty=Y(0.080+t2*0.0216);
        c.beginPath(); c.moveTo(X(x)-17,ty); c.lineTo(X(x)-9,ty); c.stroke();
        c.beginPath(); c.moveTo(X(x)+9,ty); c.lineTo(X(x)+17,ty); c.stroke();
      }
      c.fillStyle="rgba(205,213,224,0.55)";
      c.fillRect(X(x)-10,Y(0.200),20,4);
    }
    _ebConsoleFaderX.forEach(function(x,i2){ faderSlot(x,i2*11+7,i2%4===1); });
    faderSlot(0.415,131,true);                                 /* 总控推杆 */
    btn(0.345,0.085,0.052,0.024,139,true);
    btn(0.345,0.120,0.052,0.024,149,true);
    c.fillStyle="rgba(205,213,224,0.5)";                       /* 总控区标示条 */
    c.fillRect(X(0.322),Y(0.168),0.046*1600,4.5);
    c.fillRect(X(0.322),Y(0.182),0.034*1600,4.5);
  });
}
function _ebConsoleScreenTex(kind){
  return makeTex(832,500,function(c,w,h){
    c.fillStyle="#131920"; c.fillRect(0,0,w,h);
    c.fillStyle="#1c242f"; c.fillRect(0,0,w,44);               /* 顶栏 */
    ["#e8a51d","#2fce62","#3d8bd1","#35c4d8"].forEach(function(col,i){
      c.fillStyle=col; c.fillRect(16+i*86,13,68,18);
    });
    c.fillStyle="rgba(205,220,235,0.75)";
    c.fillRect(w-190,16,110,7); c.fillRect(w-190,29,72,6);
    c.fillStyle="#2fce62"; c.beginPath(); c.arc(w-34,22,8,0,7); c.fill();
    var cols=["#e8a51d","#3d8bd1","#e03a2a","#2fce62","#9a4dff","#35c4d8","#e85d9e","#f2e3c2"];
    if(kind==="layout"){
      /* 左屏：灯具布局视图，一排排灯具点位带颜色和亮度条 */
      c.strokeStyle="rgba(120,145,175,0.16)"; c.lineWidth=1.5;
      for(var gx=0;gx<=10;gx++){ c.beginPath(); c.moveTo(24+gx*62,64); c.lineTo(24+gx*62,392); c.stroke(); }
      for(var gy=0;gy<=5;gy++){ c.beginPath(); c.moveTo(24,64+gy*65.6); c.lineTo(644,64+gy*65.6); c.stroke(); }
      for(var r=0;r<5;r++) for(var k=0;k<10;k++){
        var cx=55+k*62, cy=97+r*65.6, seed=r*10+k;
        if((seed*37)%100<14) continue;
        var sel=(seed*53)%100<26;
        c.fillStyle="#202a36"; c.beginPath(); c.arc(cx,cy,21,0,7); c.fill();
        c.strokeStyle=sel?"#f2c41d":"rgba(160,180,205,0.55)"; c.lineWidth=sel?3.5:2;
        c.beginPath(); c.arc(cx,cy,21,0,7); c.stroke();
        c.fillStyle=cols[(r+(k%3===0?1:0))%8];
        c.beginPath(); c.arc(cx,cy,11,0,7); c.fill();
        c.fillStyle="rgba(255,255,255,0.8)";
        c.beginPath(); c.arc(cx-3,cy-3,4,0,7); c.fill();
        c.fillStyle="rgba(10,14,20,0.85)"; c.fillRect(cx-18,cy+25,36,6);
        c.fillStyle="#2fce62"; c.fillRect(cx-18,cy+25,36*(0.25+((seed*41)%70)/100),6);
      }
      for(var p=0;p<6;p++){                                    /* 右侧池子列 */
        c.fillStyle=p===1?"#2b4a6e":"#1e2833"; c.fillRect(664,64+p*56,144,46);
        c.fillStyle=cols[p%8]; c.fillRect(664,64+p*56,10,46);
        c.fillStyle="rgba(205,220,235,0.7)";
        c.fillRect(688,78+p*56,78,7); c.fillRect(688,93+p*56,52,6);
      }
    }else{
      /* 右屏：颜色池 + 场记列表 */
      for(var r2=0;r2<5;r2++) for(var k2=0;k2<6;k2++){
        var x=24+k2*66, y=64+r2*66, s2=r2*6+k2;
        c.fillStyle="#1e2833"; c.fillRect(x,y,56,56);
        c.fillStyle=cols[(s2*3+r2)%8]; c.fillRect(x+6,y+6,44,30);
        c.fillStyle="rgba(205,220,235,0.65)"; c.fillRect(x+8,y+44,30,6);
        if(s2===8){ c.strokeStyle="#f2c41d"; c.lineWidth=3.5; c.strokeRect(x+1.5,y+1.5,53,53); }
      }
      for(var q=0;q<8;q++){                                    /* 场记行，当前场高亮 */
        var yy=64+q*41.5;
        c.fillStyle=q===2?"#6e5410":(q%2?"#182029":"#1c242f");
        c.fillRect(436,yy,372,36);
        c.fillStyle=q===2?"#f2c41d":"#3d8bd1"; c.fillRect(436,yy,8,36);
        c.fillStyle="rgba(215,228,242,0.85)";
        c.fillRect(462,yy+9,44,8);
        c.fillRect(528,yy+9,90+((q*47)%90),8);
        c.globalAlpha=0.6; c.fillRect(528,yy+23,60+((q*31)%70),6); c.globalAlpha=1;
        c.fillStyle=q<2?"#2fce62":"rgba(160,180,205,0.4)";
        c.beginPath(); c.arc(776,yy+18,7,0,7); c.fill();
      }
    }
    /* 底栏：回放值条 */
    c.fillStyle="#1c242f"; c.fillRect(0,408,w,92);
    for(var b=0;b<12;b++){
      var bx=24+b*66, v=0.2+((b*53+(kind==="layout"?0:27))%75)/100;
      c.fillStyle="#0d1218"; c.fillRect(bx,424,48,58);
      c.fillStyle=b%4===1?"#e8a51d":"#2f9e5f";
      c.fillRect(bx+5,424+58*(1-v),38,58*v-4);
      c.fillStyle="rgba(215,228,242,0.8)"; c.fillRect(bx+8,430,26,6);
    }
  });
}
function buildLightingConsole(on){
  on=on!==false;
  var g=new THREE.Group();
  g.add(buildFlightCase(1.04,0.72,0.50,0.10,true));           /* 航空箱底座带轮，箱顶 0.60 */
  /* 楔形台身：斜面朝灯光师（+Z），侧面轮廓挤出 */
  var prof=new THREE.Shape();
  prof.moveTo(-0.31,0); prof.lineTo(0.315,0); prof.lineTo(0.315,0.045);
  prof.lineTo(0.285,0.075); prof.lineTo(-0.27,0.145); prof.lineTo(-0.31,0.132);
  prof.closePath();
  var body=new THREE.Mesh(new THREE.ExtrudeGeometry(prof,{depth:0.95,bevelEnabled:true,
    bevelThickness:0.005,bevelSize:0.005,bevelSegments:2}),M.plastic2);
  body.rotation.y=-Math.PI/2; body.position.set(0.475,0.60,0);
  body.castShadow=true; body.receiveShadow=true; g.add(body);
  /* 斜面台面组：面板贴图 + 3D 推杆/编码器/按键，倾角对齐台身斜面 */
  var dk=new THREE.Group();
  dk.position.set(0,0.716,0.0075); dk.rotation.x=Math.atan2(0.07,0.555); g.add(dk);
  var panel=put(dk,new THREE.PlaneGeometry(0.94,0.54),
    new THREE.MeshStandardMaterial({map:_ebConsolePanelTex(on),roughness:0.5,metalness:0.18}),0,0.0015,0);
  panel.rotation.x=-Math.PI/2; panel.castShadow=false;
  [-1,1].forEach(function(s){                                  /* 两侧铝饰条 */
    box(dk,0.014,0.018,0.56,M.alu,s*0.482,0.002,0);
  });
  var litMat=function(hex){
    return on?new THREE.MeshStandardMaterial({color:0x1a1c20,emissive:hex,emissiveIntensity:0.9,roughness:0.4})
             :M.plastic;
  };
  /* 6 只编码器旋钮 */
  for(var i=0;i<6;i++){
    var ex=-0.375+i*0.15;
    cyl(dk,0.028,0.007,M.blackMetal,ex,0.005,-0.180,0,0,0,28);
    cyl(dk,0.0215,0.026,M.plastic,ex,0.019,-0.180,0,0,0,28);
    cyl(dk,0.016,0.004,M.plastic2,ex,0.033,-0.180,0,0,0,24);
    var a=((i*67)%100)/100*4.4-2.2;                            /* 指示线各指一个值 */
    box(dk,0.0035,0.003,0.013,litMat(0x35c4d8),
      ex+Math.sin(a)*0.010,0.036,-0.180-Math.cos(a)*0.010,0,a,0);
  }
  /* 大 GO 键 + 总控旁黑场键 */
  rbox(dk,0.066,0.014,0.046,0.006,litMat(0x1fae52),0.252,0.008,-0.073);
  rbox(dk,0.052,0.012,0.026,0.005,litMat(0xd12a1e),0.345,0.007,0.038);
  /* 12 路推杆 + 闪控键，总控推杆红线 */
  var faderVals=[0.72,0.45,0.85,0.30,0.62,0.90,0.50,0.78,0.38,0.68,0.55,0.82];
  var flashCols=[0x2fce62,0xe8a51d,0x3d8bd1,0x2fce62];
  function fader(x,v,seed,master){
    rbox(dk,0.037,0.009,0.017,0.004,
      seed%3===0?litMat(flashCols[seed%4]):M.plastic,x,0.006,0.052);   /* 闪控键 */
    var z=0.188-v*0.108;
    box(dk,0.004,0.014,0.007,M.steel,x,0.008,z);               /* 推杆杆 */
    rbox(dk,0.034,0.013,0.017,0.004,M.plastic,x,0.016,z);      /* 推子帽 */
    box(dk,0.034,0.004,0.0035,
      new THREE.MeshStandardMaterial({color:master?0xd12a1e:0xe8eaee,roughness:0.45}),
      x,0.021,z);
  }
  _ebConsoleFaderX.forEach(function(x,k){ fader(x,faderVals[k],k,false); });
  fader(0.415,0.92,2,true);
  /* 前沿皮质腕托 */
  rbox(dk,0.92,0.030,0.072,0.013,
    new THREE.MeshStandardMaterial({color:0x1a1c20,roughness:0.88,metalness:0}),0,0.010,0.252);
  /* 双触摸屏：铰链立在台身后沿，微后仰朝灯光师 */
  [-0.235,0.235].forEach(function(cx,si){
    [-0.13,0.13].forEach(function(dx){                         /* 铰链座 + 铰链筒 */
      box(g,0.07,0.035,0.05,M.blackMetal,cx+dx,0.742,-0.292);
      cyl(g,0.014,0.075,M.steel,cx+dx,0.758,-0.296,0,0,Math.PI/2,16);
    });
    var sc=new THREE.Group();
    sc.position.set(cx,0.758,-0.296); sc.rotation.x=-0.30; g.add(sc);
    rbox(sc,0.44,0.275,0.024,0.010,M.plastic,0,0.148,0);       /* 屏框 */
    rbox(sc,0.35,0.19,0.014,0.008,M.plastic2,0,0.148,-0.016);  /* 背壳凸包 */
    var scrMat=on
      ? new THREE.MeshBasicMaterial({map:_ebConsoleScreenTex(si?"pools":"layout")})
      : new THREE.MeshStandardMaterial({color:0x11151b,roughness:0.16,metalness:0.15});
    var scr=put(sc,new THREE.PlaneGeometry(0.415,0.250),scrMat,0,0.150,0.013);
    scr.castShadow=false;
    cyl(sc,0.0035,0.005,litMat(0x2fce62),0.19,0.020,0.013,Math.PI/2,0,0,8);  /* 电源灯 */
  });
  /* 背面接口板：DMX 口一排 + 电源 + 散热孔，线垂到地面 */
  box(g,0.82,0.095,0.008,M.blackMetal,0,0.665,-0.318);
  for(var p=0;p<6;p++){
    cyl(g,0.012,0.014,M.iron,-0.30+p*0.075,0.675,-0.326,Math.PI/2,0,0,16);
    cyl(g,0.007,0.016,M.cabDark,-0.30+p*0.075,0.675,-0.327,Math.PI/2,0,0,12);
  }
  box(g,0.045,0.035,0.012,M.plastic,0.30,0.675,-0.324);        /* 电源座 */
  rbox(g,0.020,0.028,0.010,0.003,litMat(0xd12a1e),0.365,0.675,-0.324);
  for(var v2=0;v2<14;v2++)                                     /* 散热孔列 */
    box(g,0.006,0.030,0.004,M.cabDark,-0.36+v2*0.024,0.632,-0.324);
  cable(g,[V(-0.30,0.675,-0.34),V(-0.34,0.42,-0.46),V(-0.28,0.10,-0.52),V(-0.52,0.012,-0.72)],0.0075);
  cable(g,[V(-0.15,0.675,-0.34),V(-0.10,0.38,-0.48),V(-0.16,0.08,-0.56),V(0.08,0.012,-0.78)],0.0075);
  cable(g,[V(0.30,0.675,-0.34),V(0.38,0.40,-0.44),V(0.44,0.10,-0.50),V(0.70,0.012,-0.66)],0.009);
  dim(g,V(-0.50,0.02,0.62),V(0.50,0.02,0.62),"调光台 约100",0.11,V(0,0.09,0));
  dim(g,V(0.72,0,-0.10),V(0.72,1.03,-0.10),"高约1.0 m",0.11,V(0.09,0,0),V(0.06,0,0));
  return {group:g,target:V(0,0.56,0),dist:3.3,
    name:"调光台 · 双触摸屏", dims:"约 1×0.7×1 m · 航空箱底座",
    sub:"灯光师工位一件：双触摸屏铰链立在台身后沿（左屏灯具布局、右屏颜色池加场记，无字无品牌），斜面台面 6 只编码器旋钮带小屏、指令键区和数字键盘、大 GO 键，12 路回放推杆带条形小屏和闪控键、右边总控推杆和黑场键，前沿皮质腕托；整台架在带轮航空箱上，背面 DMX 口、电源、散热孔和垂地线缆齐全。",
    specs:[["整体","约 100×70×100 cm 含箱含屏（推算待确认）"],
      ["屏幕","双触摸屏 · 约 44×27.5 cm/块（推算待确认）"],
      ["台面","12 路推杆 + 总控 · 6 编码器 · 指令键/数字键盘"],
      ["底座","航空箱带轮 · 约 104×72 cm（推算待确认）"],
      ["调用","EB.tiaoGuangTai · on:false 关屏看模型"]],
    note:"<b>待确认：</b>2026-12-18 新增入库，整体约 1×0.7×1 米、双屏和推杆路数按常见租赁双屏控台推算；本地实际款式（单屏/双屏、推杆数、箱子高度）不同，告诉我再对款。"};
}


/* ================================================================
   对外调用层 · EB（新场景只用这一层，不要再搬零件代码）

   约定：
   - 单位一律米，Y 轴向上，+Z 为正面（朝观众）。
   - 每个 EB.* 函数收一个参数对象（可省略，都有定版默认值），
     返回一个 THREE.Group，摆好 position / rotation 后 add 进场景。
   - 场景调用默认不带尺寸标注线，也不带斜坡上的 PVC 字位虚线框；
     要看标注传 annotations:true，要字位框传 pvcBand:true。
   - 特效件的动画挂在 group.userData.tick 上，渲染循环里每帧调
     EB.update(scene, performance.now()) 即可全部动起来。
   - 每张 3D 图必须放可见的「效果开关」：调
     EB.xiaoGuoKaiGuan(scene, on)，关闭时光束/辉光/灯珠亮面/
     粒子/烟雾/彩纸和特效动画全停，只看模型；再点恢复原状态。
   - 颜色键：舞台 red/grey/blue；灯光 warmwhite（默认暖白）/white/
     blue/purple/red/green/gold（帕灯另有 warm 暖黄、无 gold）；
     贵宾椅 red（红椅套白蝴蝶结）/white（白椅套红蝴蝶结）；
     塑料凳、一米线 red/blue；彩烟 red/blue/green/yellow/purple/
     pink/orange；PVC 立体字 white/red/gold/blue/black/grey，
     彩烟和立体字也可传十六进制颜色；启动球 gold（默认）/red/
     blue/purple/white/green 或十六进制。
   - 贴图参数 texture 传 THREE.Texture；LED / 喷绘也可传 color
     十六进制纯色块（如 0xb51d24）。
   - LED 背景（作者 2026-12-18 定）：作图没指定图片做贴图时，
     屏面默认按色系填充绚丽背景、无文字。theme 七套：
     hongjin 红金庆典（默认）/ lanzi 蓝紫霓虹 / lanqing 蓝青科技 /
     lvjin 绿金森系 / fenzi 粉紫梦幻 / chenghong 橙红晚霞，
     也认中文名（"蓝青""晚霞"等）。优先级 texture > color > theme。
     场景定了主色调就把主副屏传同一套 theme；没定就别传，默认红金。
     异形屏只要贴图：EB.ledBeiJing({w,h,theme}) 返回 THREE.Texture。
   完整清单与示例见同目录 README.md。
   ================================================================ */
/* ================================================================
   2026-12-19 新增七件（定版单入库）
   灯光三台（面光/图案/染色）：先 Gemini 写初稿，作者验收不对，
   Muse 查实物图后自行重建模（图案灯只打光柱不打花型）。
   组合四件（大棚/控台全套/标准展位/签到区）：Muse 用库里
   现有组件拼装。大棚四周不围只顶喷绘、长边只两端立柱；
   控台不带桁架喷绘围挡（均作者2026-12-19晚改定）。
   ================================================================ */

/* 轻量 400 铝架梁：四弦杆+环框+斜腹杆，p1→p2 任意方向。
   大棚这种大跨结构用它，不逐段调 trussSegment 免得网格爆炸；
   截面仍是定版 40cm。 */
function aluBeam400(parent,p1,p2){
  var dir=p2.clone().sub(p1), len=dir.length();
  var g=new THREE.Group();
  g.position.copy(p1).addScaledVector(dir,0.5);
  g.quaternion.setFromUnitVectors(V(1,0,0),dir.normalize());
  parent.add(g);
  var s=0.17;
  [[s,s],[s,-s],[-s,s],[-s,-s]].forEach(function(q){
    tube(g,V(-len/2,q[0],q[1]),V(len/2,q[0],q[1]),0.026,M.alu,10);
  });
  var n=Math.max(1,Math.round(len/2)), step=len/n;
  for(var i=0;i<=n;i++){
    var x=-len/2+i*step;
    box(g,0.03,0.37,0.03,M.aluBrace,x,0,s);
    box(g,0.03,0.37,0.03,M.aluBrace,x,0,-s);
    box(g,0.03,0.03,0.37,M.aluBrace,x,s,0);
    box(g,0.03,0.03,0.37,M.aluBrace,x,-s,0);
    if(i<n){
      var x2=x+step, flip=i%2?1:-1;
      tube(g,V(x,flip*s,s),V(x2,-flip*s,s),0.013,M.aluBrace,8);
      tube(g,V(x,-flip*s,-s),V(x2,flip*s,-s),0.013,M.aluBrace,8);
      tube(g,V(x,s,flip*s),V(x2,s,-flip*s),0.013,M.aluBrace,8);
      tube(g,V(x,-s,-flip*s),V(x2,-s,flip*s),0.013,M.aluBrace,8);
    }
  }
  return g;
}
/* 喷绘布材质：空白面带拼缝线，texture 传图替换（文字后期加） */
function sprayClothMat(colorHex,texture,repX){
  if(texture) return new THREE.MeshStandardMaterial({map:texture,
    roughness:0.88,metalness:0,side:THREE.DoubleSide});
  var css="#"+new THREE.Color(colorHex).getHexString();
  var t=makeTex(512,512,function(c,w,h){
    c.fillStyle=css; c.fillRect(0,0,w,h);
    c.strokeStyle="rgba(60,64,70,0.28)"; c.lineWidth=3;
    for(var i=0;i<=4;i++){ c.beginPath(); c.moveTo(i*w/4,0); c.lineTo(i*w/4,h); c.stroke(); }
    c.strokeStyle="rgba(60,64,70,0.16)";
    c.beginPath(); c.moveTo(0,h/2); c.lineTo(w,h/2); c.stroke();
    noiseOver(c,w,h,900,["rgba(0,0,0,0.05)","rgba(255,255,255,0.06)"],0.5,3);
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(repX||1,1);
  return new THREE.MeshStandardMaterial({map:t,roughness:0.88,metalness:0,
    side:THREE.DoubleSide});
}

/* ---------- 大棚：铝架400 + 喷绘布，人字顶 ----------
   默认长30×宽20×高12m（作者 2026-12-19 定），檐高8.5m推算；
   每5m一榀门架，顶布+后围布+两端山墙喷绘，正面长边敞开
   看结构，檐口红色喷绘横幅带留空后期加字。 */
function compDaPeng(o){
  o=_ebOpts(o,{l:30,w:20,h:12,eave:8.5,color:0xf2f0ea,texture:null});
  var g=new THREE.Group(), L=o.l, W=o.w, H=o.h, E=o.eave;
  var cloth=sprayClothMat(o.color,o.texture,Math.round(L/5));
  /* 四角立柱：30米长边只两端各一根，中间不加（作者2026-12-19改） */
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    var x=sx*L/2, z=sz*W/2;
    aluBeam400(g,V(x,0,z),V(x,E,z));
    box(g,0.85,0.03,0.85,M.blackMetal,x,0.015,z);
    sandbag(g,x-sx*0.30,0.10,z-sz*0.30,sx*0.07);
    /* 角部斜撑：沿长边和短边各一根 */
    tube(g,V(x,E*0.55,z),V(x-sx*2.6,0.05,z),0.024,M.alu,10);
    tube(g,V(x,E*0.55,z),V(x,0.05,z-sz*2.6),0.024,M.alu,10);
    box(g,0.30,0.02,0.30,M.blackMetal,x-sx*2.6,0.012,z);
    box(g,0.30,0.02,0.30,M.blackMetal,x,0.012,z-sz*2.6);
  });});
  /* 两端人字斜梁 + 三角中间横杠也是铝架，三角区域喷绘挡住（作者2026-12-19改） */
  [-1,1].forEach(function(sx){
    [-1,1].forEach(function(sz){
      aluBeam400(g,V(sx*L/2,E,sz*W/2),V(sx*L/2,H,0));
    });
    aluBeam400(g,V(sx*L/2,E,-W/2),V(sx*L/2,E,W/2));
    aluBeam400(g,V(sx*L/2,E,0),V(sx*L/2,H,0));   /* 三角中间竖支一根铝架 */
    /* 喷绘从外面盖住铝架：三角布外移并放大，斜梁/横杠/竖杆全挡住 */
    /* 三角喷绘边线与顶喷绘坡面齐平对齐（作者2026-12-20改）：
       按顶布外移量算出坡面在端头的顶点位置 */
    var sl=Math.hypot(W/2,H-E), offY=0.30*(W/2)/sl+0.10, offZ=0.30*(H-E)/sl;
    var extZ=0.275*(W/2)/sl, extY=-0.275*(H-E)/sl;
    var tri=new THREE.Shape();
    /* 五边形：斜边与顶喷绘坡面齐平，下沿垂到横杠以下盖住铝架 */
    tri.moveTo(-W/2-offZ-extZ,E-0.28); tri.lineTo(W/2+offZ+extZ,E-0.28);
    tri.lineTo(W/2+offZ+extZ,E+offY+extY); tri.lineTo(0,H+offY);
    tri.lineTo(-W/2-offZ-extZ,E+offY+extY); tri.closePath();
    var triGeo=new THREE.ShapeGeometry(tri);
    var uv=triGeo.attributes.uv, pos=triGeo.attributes.position;
    for(var i=0;i<uv.count;i++) uv.setXY(i,(pos.getX(i)+W/2)/5,(pos.getY(i)-E)/5);
    var triMat=cloth.clone(); triMat.side=THREE.DoubleSide;
    var triMesh=new THREE.Mesh(triGeo,triMat);
    triMesh.rotation.y=sx>0?Math.PI/2:-Math.PI/2;
    triMesh.position.x=sx*(L/2+0.35);
    triMesh.castShadow=true; triMesh.receiveShadow=true;
    g.add(triMesh);
  });
  /* 纵向檐梁、脊梁、屋面檩条跨30米 */
  [-1,1].forEach(function(s){
    aluBeam400(g,V(-L/2,E,s*W/2),V(L/2,E,s*W/2));
    [0.25,0.5,0.75].forEach(function(t){
      tube(g,V(-L/2,E+(H-E)*t,s*W/2*(1-t)),V(L/2,E+(H-E)*t,s*W/2*(1-t)),0.035,M.alu,10);
    });
  });
  aluBeam400(g,V(-L/2,H,0),V(L/2,H,0));
  /* 只留顶上喷绘两坡，四周不围（作者2026-12-19改） */
  var slope=Math.hypot(W/2,H-E);
  [-1,1].forEach(function(s){
    var roof=put(g,new THREE.PlaneGeometry(L+0.7,slope+0.55,24,6),cloth,
      0,(E+H)/2+0.10,s*W/4);
    var yAxis=V(0,H-E,-s*W/2).normalize();
    var xAxis=V(1,0,0);
    var zAxis=new THREE.Vector3().crossVectors(xAxis,yAxis);
    if(zAxis.y<0){ zAxis.negate(); xAxis=V(-1,0,0); }  /* 法线朝外，两坡都盖在铝架外面 */
    roof.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(xAxis,yAxis,zAxis));
    roof.position.addScaledVector(zAxis,0.30);   /* 顶喷绘从外面盖住檐梁脊梁 */
  });
  g.userData.l=L; g.userData.w=W; g.userData.h=H; g.userData.eave=E;
  g.userData.columns=4;
  return g;
}
function buildDaPeng(o){
  o=o||{};
  var g=compDaPeng(o);
  var L=o.l||30, W=o.w||20, H=o.h||12;
  dim(g,V(-L/2,0.02,W/2+2.2),V(L/2,0.02,W/2+2.2),"长 "+L+" m",0.85,V(0,0.55,0));
  dim(g,V(L/2+2.4,0.02,-W/2),V(L/2+2.4,0.02,W/2),"宽 "+W+" m",0.85,V(0,0.55,0));
  dim(g,V(-L/2-2.2,0,W/2),V(-L/2-2.2,H,W/2),"高 "+H+" m",0.85,V(0.55,0,0),V(-0.4,0,0));
  return {group:g,target:V(0,4.6,0),dist:52,
    name:"铝架喷绘大棚 · 人字顶",dims:L+" × "+W+" × 高 "+H+" m",
    sub:"400铝架人字顶大棚：30米长边只两端立柱（四角共4根、中间不加），两端人字斜梁、三角中间横杠+竖杆都是铝架、三角喷绘从外面盖住铝架，纵向檐梁脊梁檩条连通。顶上喷绘两坡，四周不围布，通透敞开。",
    specs:[["长 × 宽 × 高",L+" × "+W+" × "+H+" m（定版）"],["檐高","8.5 m（推算待确认）"],
      ["立柱","400铝架 · 四角4根 · 长边中间不加"],
      ["覆盖","顶喷绘+两端三角喷绘 · 四周不围"]],
    note:"<b>待确认：</b>檐高8.5m按总高12m推的。调用 EB.daPeng({l:30,w:20,h:12})，原点占地中心地面、长边沿X；texture 传顶布画面。"};
}
/* ---------- 控台全套：帐篷+调音台+调光台+椅+围挡 ----------
   正面 +Z 朝舞台，台面面板朝 -Z 操作者；围挡在舞台侧遮挡。 */
function compKongTai(o){
  o=_ebOpts(o,{tent:true,hoarding:false,on:true});
  var g=new THREE.Group();
  if(o.tent){
    var t=_ebStrip(buildTent33().group,{});
    t.position.set(0,0,-0.25); g.add(t);
  }
  var mixer=_ebStrip(buildMixerSet().group,{});
  mixer.position.set(-0.95,0,0.30); mixer.rotation.y=Math.PI; g.add(mixer);
  var console_=_ebStrip(buildLightingConsole(o.on).group,{});
  console_.position.set(1.02,0,0.30); console_.rotation.y=Math.PI; g.add(console_);
  [-0.95,1.02].forEach(function(x){
    var ch=vipChairGroup("red"); ch.position.set(x,0,-0.88); g.add(ch);
  });
  var distro=_ebStrip(buildDistro().group,{});
  distro.position.set(2.35,0,0.15); distro.rotation.y=-Math.PI/2; g.add(distro);
  if(o.hoarding){
    var hd=_ebStrip(buildHoarding(2,"grey").group,{});
    hd.position.set(0,0,2.05); hd.rotation.y=Math.PI; g.add(hd);
    [-0.55,0.55].forEach(function(x){
      var cr=cableRampUnit(); cr.position.set(x,0,2.75); g.add(cr);
    });
  }
  g.userData.tent=o.tent; g.userData.hoarding=o.hoarding;
  return g;
}
function buildKongTai(o){
  var g=compKongTai(o||{});
  dim(g,V(-1.5,0.02,2.3),V(1.5,0.02,2.3),"帐篷宽 3.0 m",0.22,V(0,0.16,0));
  return {group:g,target:V(0,1.05,0.4),dist:12.5,
    name:"控台全套 · 音响+灯光",dims:"3×3帐篷 · 占地约5×3.5m",
    sub:"户外演出控台区整套：3×3帐篷遮雨，里面调音台+机柜和调光台并排、面板朝操作者，两把贵宾椅，侧面配电箱。不带桁架喷绘围挡（作者2026-12-19改），全部调用库里现有组件拼装。",
    specs:[["帐篷","3×3m 红色折叠帐篷"],["音响","调音台16路+设备机柜"],
      ["灯光","调光台双触摸屏"],["围挡","默认不带 · hoarding:true 加"],["座椅","贵宾椅×2"]],
    note:"<b>调用：</b>EB.kongTaiQuanTao()，原点帐篷中心地面、+Z朝舞台；tent:false 不要帐篷，hoarding:true 加围挡。"};
}

/* ---------- 3×3 标准展位：桁架+喷绘背景+喷绘顶布 ----------
   定版：3×3×3m，里面长条桌2.4m+贵宾椅2把，正面敞开。 */
function compZhanWei(o){
  o=_ebOpts(o,{w:3,d:3,h:3,texture:null,color:0xf4f1e8,
               bandColor:0x9d1219,bandTexture:null});
  var g=new THREE.Group(), W=o.w, D=o.d, H=o.h;
  var cloth=sprayClothMat(o.color,o.texture,1);
  var bandMat=sprayClothMat(o.bandColor,o.bandTexture,1);
  [-1,1].forEach(function(sx){ [-1,1].forEach(function(sz){
    var col=compTrussVertical(H,"iron");
    col.position.set(sx*(W/2-0.1),H/2,sz*(D/2-0.1)); g.add(col);
    box(g,0.42,0.025,0.42,M.blackMetal,sx*(W/2-0.1),0.013,sz*(D/2-0.1));
  });});
  [-1,1].forEach(function(sz){
    var run=compTrussRun(W-0.2,"iron");
    run.position.set(0,H-0.12,sz*(D/2-0.1)); g.add(run);
  });
  [-1,1].forEach(function(sx){
    var run=compTrussRun(D-0.2,"iron");
    run.rotation.y=Math.PI/2;
    run.position.set(sx*(W/2-0.1),H-0.12,0); g.add(run);
  });
  /* 喷绘背景（满盖背面）+ 喷绘顶布 + 正面眉头喷绘 */
  put(g,new THREE.PlaneGeometry(W+0.12,H,12,8),cloth,0,H/2,-D/2-0.02);
  var roof=put(g,new THREE.PlaneGeometry(W+0.12,D+0.12,12,12),cloth,0,H+0.03,0);
  roof.rotation.x=-Math.PI/2;
  put(g,new THREE.PlaneGeometry(W+0.12,0.55,12,2),bandMat,0,H-0.30,D/2+0.02);
  /* 里面：2.4m 长条桌 + 贵宾椅2把 */
  var table=_ebStrip(buildLongTable(2.4).group,{});
  table.position.set(0,0,0.80); g.add(table);
  [-0.6,0.6].forEach(function(x){
    var ch=vipChairGroup("red"); ch.position.set(x,0,0.08); g.add(ch);
  });
  sandbag(g,-W/2+0.25,0.10,-D/2+0.35,0.06);
  sandbag(g,W/2-0.25,0.10,-D/2+0.35,-0.05);
  g.userData.w=W; g.userData.d=D; g.userData.h=H;
  return g;
}
function buildZhanWei(o){
  var g=compZhanWei(o||{});
  dim(g,V(-1.5,0.02,2.3),V(1.5,0.02,2.3),"宽 3.0 m",0.20,V(0,0.15,0));
  dim(g,V(2.2,0.02,-1.5),V(2.2,0.02,1.5),"深 3.0 m",0.20,V(0,0.15,0));
  dim(g,V(-2.1,0,1.2),V(-2.1,3,1.2),"高 3.0 m",0.20,V(0.15,0,0),V(-0.08,0,0));
  return {group:g,target:V(0,1.35,0),dist:9.5,
    name:"标准展位 3×3",dims:"3 × 3 × 高 3 m",
    sub:"200铁桁架四柱顶梁，背面喷绘背景满盖、顶部喷绘顶布、正面红色眉头喷绘留空，里面2.4米长条桌加两把贵宾椅。展会市集标摊直接调用，连排摆就是一排展位。",
    specs:[["尺寸","3×3×3 m（定版）"],["框架","200铁桁架"],["背景/顶布","喷绘布 · 空白带拼缝"],
      ["眉头","红色喷绘 · 留空后期加字"],["家具","长条桌2.4m + 贵宾椅×2"]],
    note:"<b>调用：</b>EB.biaoZhunZhanWei()，原点占地中心地面、正面+Z敞开；texture 传背景图，bandTexture 传眉头图。连排时沿X每3.1m摆一个。"};
}

/* ---------- 签到区：5×3 红喷绘背景 + 1.8桌 + 贵宾椅2 ----------
   定版规格，背景调用桁架喷绘组件，画面留空后期贴图。 */
function compQianDaoQu(o){
  o=_ebOpts(o,{w:5,h:3,color:0x9d1219,texture:null,carpet:false});
  var g=new THREE.Group();
  var banner=compBanner(o.w,o.h,{color:o.color,texture:o.texture});
  banner.position.z=-1.0; g.add(banner);
  var table=_ebStrip(buildLongTable(1.8).group,{});
  table.position.set(0,0,0.45); g.add(table);
  [-0.5,0.5].forEach(function(x){
    var ch=vipChairGroup("red"); ch.position.set(x,0,-0.15); g.add(ch);
  });
  if(o.carpet){
    var cp=_ebStrip(buildRedCarpet(3.4,2.6).group,{});
    cp.position.set(0,0,1.55); g.add(cp);
  }
  g.userData.w=o.w; g.userData.h=o.h;
  return g;
}
function buildQianDaoQu(o){
  var g=compQianDaoQu(o||{});
  dim(g,V(-2.5,0.02,1.7),V(2.5,0.02,1.7),"背景宽 5.0 m",0.22,V(0,0.16,0));
  return {group:g,target:V(0,1.35,-0.3),dist:10.5,
    name:"签到区整套",dims:"背景 5×3 m · 桌1.8m · 椅×2",
    sub:"5×3米红色喷绘背景（桁架喷绘组件，满盖正面、后斜撑配重），前面1.8米红垂布长条桌、两把贵宾椅。开业、会议、庆典签到区整套调用，背景画面留空后期贴图。",
    specs:[["背景","5×3 m 红色喷绘（定版）"],["长条桌","1.8 m 红垂布"],
      ["贵宾椅","×2 红椅套"],["红地毯","默认不带 · carpet:true 加"]],
    note:"<b>调用：</b>EB.qianDaoQu()，原点签到桌中心地面、正面+Z；texture 传背景画面图，color 换背景色。"};
}

/* ---------- 灯光三台（Gemini 初稿，Muse 修正整合） ---------- */
function buildMianGuangDeng(on,colorKey){
  var col=BEAM_COLORS[colorKey]||BEAM_COLORS.warmwhite;
  var g=new THREE.Group();
  /* U形方管提手/支架 + 侧面大旋钮（按实物图） */
  [-1,1].forEach(function(s){
    squareBar(g,V(s*0.21,0.42,-0.02),V(s*0.21,0.92,-0.02),0.028,M.blackMetal);
    var knob=cyl(g,0.055,0.035,M.plastic,s*0.225,0.42,-0.02,0,0,Math.PI/2,24);
    knob.rotation.z=Math.PI/2;
  });
  squareBar(g,V(-0.21,0.92,-0.02),V(0.21,0.92,-0.02),0.028,M.blackMetal);
  /* 方形长筒机身，侧面纵向散热槽 */
  var head=new THREE.Group(); head.position.y=0.42; head.rotation.x=0.14; g.add(head);
  rbox(head,0.34,0.34,0.48,0.025,M.plastic,0,0,-0.04);
  [-1,1].forEach(function(s){
    for(var i=0;i<5;i++)
      box(head,0.006,0.018,0.40,M.plastic2,s*0.172,-0.11+i*0.055,-0.04);
  });
  for(var j=0;j<5;j++)
    box(head,0.018,0.006,0.40,M.plastic2,-0.11+j*0.055,0.172,-0.04);
  var scr=put(head,new THREE.PlaneGeometry(0.09,0.05),
    new THREE.MeshBasicMaterial({map:displayTex("COB")}),0,0.03,-0.282,0,Math.PI,0);
  scr.castShadow=false;
  /* 前面大圆反光碗 + 中心黄色COB方块 */
  cyl(head,0.175,0.035,M.blackMetal,0,0,0.20,Math.PI/2,0,0,40);
  var faceTex=makeTex(256,256,function(c,w,h){
    var gr=c.createRadialGradient(128,128,10,128,128,128);
    gr.addColorStop(0,on?"#fff6e0":"#d8d5cc");
    gr.addColorStop(0.55,on?"#f3e9d2":"#c9c6bd");
    gr.addColorStop(1,"#8f8c84");
    c.fillStyle=gr; c.beginPath(); c.arc(128,128,128,0,7); c.fill();
    c.fillStyle=on?"#ffd83d":"#c9a83c";
    c.fillRect(128-26,128-26,52,52);
    c.strokeStyle="rgba(120,90,20,0.6)"; c.lineWidth=3;
    c.strokeRect(128-26,128-26,52,52);
  });
  var offMat=new THREE.MeshStandardMaterial({map:faceTex,metalness:0.35,roughness:0.3});
  var face=put(head,new THREE.CircleGeometry(0.16,40),
    on?new THREE.MeshBasicMaterial({map:faceTex,toneMapped:false}):offMat,0,0,0.219);
  face.castShadow=false;
  if(on){
    _ebEffectMaterial(face,offMat);
    var gl=glowSprite(col[1],0.80); gl.material.opacity=0.75; gl.material.toneMapped=false;
    gl.position.z=0.28; head.add(gl);
    lightCone(head,0.23,3.4,0.80,col[1],0.085);
  }
  /* 四叶遮光板：圆角大叶片 + 方形线框铰接 */
  var bdMat=new THREE.MeshStandardMaterial({color:0x1a1c1f,metalness:0.35,
    roughness:0.55,side:THREE.DoubleSide});
  function leaf(w,h){
    var sh=new THREE.Shape(), r=Math.min(w,h)*0.32;
    sh.moveTo(-w/2+r,-h/2); sh.lineTo(w/2-r,-h/2);
    sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
    sh.lineTo(w/2,h/2-r); sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
    sh.lineTo(-w/2+r,h/2); sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
    sh.lineTo(-w/2,-h/2+r); sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
    var m=new THREE.Mesh(new THREE.ShapeGeometry(sh,10),bdMat);
    m.castShadow=true; return m;
  }
  /* 上下挡板向外翻开（作者2026-12-20纠正：之前翻反了） */
  var top=leaf(0.44,0.27); top.position.set(0,0.27,0.30); top.rotation.x=0.62; head.add(top);
  var bot=leaf(0.44,0.27); bot.position.set(0,-0.27,0.30); bot.rotation.x=-0.62; head.add(bot);
  var lf=leaf(0.27,0.44); lf.position.set(-0.27,0,0.30); lf.rotation.y=0.62; head.add(lf);
  var rt=leaf(0.27,0.44); rt.position.set(0.27,0,0.30); rt.rotation.y=-0.62; head.add(rt);
  [[-0.19,0.19],[0.19,0.19],[0.19,-0.19],[-0.19,-0.19]].forEach(function(q,i,arr){
    var n=arr[(i+1)%4];
    tube(head,V(q[0],q[1],0.225),V(n[0],n[1],0.225),0.006,M.steel,8);
  });
  cable(g,[V(0.10,0.30,-0.24),V(0.26,0.55,-0.18),V(0.30,0.88,-0.02)],0.0065);
  dim(g,V(-0.34,0.10,0.62),V(0.34,0.10,0.62),"机身宽 340",0.075,V(0,0.06,0));
  return {group:g,target:V(0,0.50,0.80),dist:4.8,
    name:"面光灯 · COB 200W",dims:"方形机身340 · 大反光碗 · 四叶遮光板",
    sub:"COB面光灯（按实物图建模）：方形长筒机身带纵向散热槽，前面大圆反光碗、中心黄色COB，四叶圆角遮光板，顶部U形提手。挂面光架朝舞台打人物面光，光锥宽而柔，默认暖白可换色。",
    specs:[["功率","200W COB（推算待确认）"],["出光角","约60°"],["灯光颜色",on?col[0]:"关灯"],
      ["遮光","四叶圆角遮光板"],["吊挂","U形支架"],["控制","DMX512"]],
    note:"<b>摆法：</b>挂台口龙门架或面光架，灯头朝舞台人物；调用 EB.mianGuangDeng({color:\"warmwhite\"})，原点机身中心下方、灯头朝+Z。"};
}
function buildTuAnDeng(on,colorKey){
  var col=BEAM_COLORS[colorKey]||BEAM_COLORS.warmwhite;
  var g=new THREE.Group();
  /* 宽大梯形底座 + 前面板显示屏按钮（按实物图） */
  rbox(g,0.44,0.17,0.36,0.035,M.plastic,0,0.085,0);
  rbox(g,0.38,0.05,0.31,0.02,M.plastic2,0,0.19,0);
  var panel=rbox(g,0.30,0.11,0.02,0.01,M.cabDark,0,0.085,0.175);
  panel.rotation.x=-0.18;
  var scr=put(g,new THREE.PlaneGeometry(0.11,0.045),
    new THREE.MeshBasicMaterial({map:displayTex("SPOT")}),0,0.105,0.188);
  scr.rotation.x=-0.18; scr.castShadow=false;
  for(var i=0;i<4;i++){
    var b=cyl(g,0.013,0.012,M.chrome,-0.075+i*0.05,0.052,0.186,Math.PI/2-0.18,0,0,16);
    b.castShadow=false;
  }
  /* 粗壮支架臂 */
  [-1,1].forEach(function(s){
    var arm=rbox(g,0.07,0.42,0.16,0.025,M.plastic,s*0.20,0.38,-0.01);
    arm.rotation.z=-s*0.06;
    cyl(g,0.075,0.05,M.plastic2,s*0.20,0.58,-0.01,0,0,Math.PI/2,28);
  });
  /* 圆筒形大灯头，前端同心圆镜头环+凸透镜，侧面散热格栅 */
  var head=new THREE.Group(); head.position.set(0,0.58,-0.01);
  head.rotation.x=-0.42; g.add(head);
  cyl(head,0.195,0.44,M.plastic,0,0,-0.02,Math.PI/2,0,0,40);
  cyl(head,0.20,0.05,M.plastic2,0,0,-0.22,Math.PI/2,0,0,40);
  [-1,1].forEach(function(s){
    for(var k=0;k<5;k++)
      box(head,0.008,0.012,0.16,M.hole,s*0.196,-0.06+k*0.032,-0.10);
  });
  cyl(head,0.205,0.035,M.blackMetal,0,0,0.20,Math.PI/2,0,0,40);
  cyl(head,0.165,0.04,M.plastic2,0,0,0.225,Math.PI/2,0,0,40);
  cyl(head,0.125,0.035,M.blackMetal,0,0,0.245,Math.PI/2,0,0,36);
  var offMat=new THREE.MeshStandardMaterial({color:0x39566e,metalness:0.15,roughness:0.08});
  var lens=put(head,new THREE.SphereGeometry(0.105,32,20),
    on?new THREE.MeshBasicMaterial({toneMapped:false,
        color:new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.4)}):offMat,
    0,0,0.235);
  lens.scale.z=0.45; lens.castShadow=false;
  if(on){
    _ebEffectMaterial(lens,offMat);
    var gl=glowSprite(col[1],0.55); gl.material.opacity=0.85; gl.material.toneMapped=false;
    gl.position.z=0.32; head.add(gl);
    lightCone(head,0.28,4.6,0.50,col[1],0.13);   /* 只打光柱，不打花型（定版） */
  }
  dim(g,V(-0.22,0,0.55),V(0.22,0,0.55),"底座宽 440",0.075,V(0,0.06,0));
  return {group:g,target:V(0,0.80,1.25),dist:5.8,
    name:"摇头图案灯",dims:"底座440 · 圆筒灯头Ø400",
    sub:"摇头图案灯（按实物图建模）：宽大底座带显示屏按钮，粗壮支架臂，圆筒形大灯头、同心圆镜头环加凸透镜。开灯只打光柱体现形状，不打花型投射，默认暖白可换色。",
    specs:[["功率","350W（推算待确认）"],["出光","光柱 · 不打花型"],
      ["灯光颜色",on?col[0]:"关灯"],["光束角","约15°"],["控制","DMX512"],["重量","约14 kg"]],
    note:"<b>摆法：</b>挂龙门架/U形架或放台面两侧；调用 EB.tuAnDeng({color:\"gold\"})，原点底座底地面、灯头朝+Z抬头。"};
}
function buildRanSeDeng(on,colorKey){
  var col=BEAM_COLORS[colorKey]||BEAM_COLORS.warmwhite;
  var g=new THREE.Group();
  /* 扁方底座 + 显示屏按钮（按实物图） */
  rbox(g,0.38,0.13,0.32,0.025,M.plastic,0,0.065,0);
  var scr=put(g,new THREE.PlaneGeometry(0.10,0.045),
    new THREE.MeshBasicMaterial({map:displayTex("WASH")}),-0.05,0.07,0.162);
  scr.castShadow=false;
  for(var i=0;i<4;i++){
    var b=cyl(g,0.011,0.010,M.chrome,0.045+(i%2)*0.045,0.085-Math.floor(i/2)*0.04,0.162,
      Math.PI/2,0,0,14);
    b.castShadow=false;
  }
  /* 宽大支架臂包住灯头两侧 */
  [-1,1].forEach(function(s){
    var arm=rbox(g,0.075,0.40,0.20,0.03,M.plastic,s*0.215,0.32,-0.01);
    arm.rotation.z=-s*0.05;
    cyl(g,0.07,0.05,M.plastic2,s*0.215,0.50,-0.01,0,0,Math.PI/2,28);
  });
  /* 圆盘灯头，19颗大透镜蜂眼占满灯面 */
  var head=new THREE.Group(); head.position.set(0,0.50,-0.01);
  head.rotation.x=0.12; g.add(head);
  cyl(head,0.215,0.22,M.plastic2,0,0,-0.02,Math.PI/2,0,0,44);
  cyl(head,0.22,0.025,M.blackMetal,0,0,0.095,Math.PI/2,0,0,44);
  var offMat=new THREE.MeshStandardMaterial({color:0x9aa2ab,metalness:0.55,roughness:0.18});
  var lensMat=on?new THREE.MeshBasicMaterial({toneMapped:false,
      color:new THREE.Color(col[1]).lerp(new THREE.Color(0xffffff),0.25)}):offMat;
  function bead(x,y){
    cyl(head,0.041,0.018,M.cabDark,x,y,0.105,Math.PI/2,0,0,24);
    var d=put(head,new THREE.SphereGeometry(0.037,24,16),lensMat,x,y,0.112);
    d.scale.z=0.62; d.castShadow=false;
    if(on) _ebEffectMaterial(d,offMat);
  }
  bead(0,0);
  for(var a1=0;a1<6;a1++){ var t1=a1*Math.PI/3; bead(Math.cos(t1)*0.080,Math.sin(t1)*0.080); }
  for(var a2=0;a2<12;a2++){ var t2=a2*Math.PI/6+0.26; bead(Math.cos(t2)*0.158,Math.sin(t2)*0.158); }
  if(on){
    var gl=glowSprite(col[1],0.80); gl.material.opacity=0.78; gl.material.toneMapped=false;
    gl.position.z=0.22; head.add(gl);
    lightCone(head,0.16,3.2,0.92,col[1],0.10);
  }
  dim(g,V(-0.22,0,0.55),V(0.22,0,0.55),"灯头 Ø440",0.075,V(0,0.06,0));
  return {group:g,target:V(0,0.55,0.85),dist:5.0,
    name:"染色灯 · 蜂眼摇头",dims:"灯头Ø440 · 19颗大透镜",
    sub:"LED蜂眼染色灯（按实物图建模）：19颗大透镜紧密占满圆形灯面，圆盘灯头、宽大支架臂、扁方底座带显示屏。宽角光锥大面积染色，默认暖白可换色。",
    specs:[["灯珠","19颗大透镜蜂眼"],["出光角","约40°宽角"],
      ["灯光颜色",on?col[0]:"关灯"],["控制","DMX512"],["重量","约8 kg"]],
    note:"<b>摆法：</b>挂架或放台面，朝背景幕/舞台染色；调用 EB.ranSeDeng({color:\"purple\"})，原点底座底地面、灯头朝+Z。"};
}
function _ebOpts(o,d){
  var r={},k;
  for(k in d) r[k]=d[k];
  if(o) for(k in o) if(o[k]!==undefined) r[k]=o[k];
  return r;
}
function _ebStrip(g,o){
  o=o||{};
  var kill=[];
  g.traverse(function(n){
    if(!n.userData) return;
    if(n.userData.ebAnnotation && !o.annotations) kill.push(n);
    else if(n.userData.ebPvcBand && !o.pvcBand) kill.push(n);
  });
  kill.forEach(function(n){ if(n.parent) n.parent.remove(n); });
  return g;
}
function _ebPreview(p,o){
  var g=_ebStrip(p.group,o||{});
  if(p.tick){
    g.userData.tick=p.tick;
    var tid="ebt"+(++_ebRegSeq);
    _ebTickReg[tid]=p.tick;
    g.userData.ebTickId=tid;
  }
  g.userData.ebName=p.name; g.userData.ebDims=p.dims;
  return g;
}
function _ebSize(s){
  if(!s) return null;
  var p=String(s).replace("×","x").split(/[-x]/);
  return [parseFloat(p[0]),parseFloat(p[1])];
}
function _ebArtwork(kind,tex,fn){
  if(!tex) return fn();
  var old;
  if(kind==="liping"){ old=LIPING_ARTWORK; LIPING_ARTWORK=tex; }
  else if(kind==="menxing"){ old=MENXING_ARTWORK; MENXING_ARTWORK=tex; }
  else if(kind==="daoqi"){ old=DAOQI_ARTWORK; DAOQI_ARTWORK=tex; }
  else if(kind==="aboard"){ old=ABOARD_ARTWORK; ABOARD_ARTWORK=tex; }
  else if(kind==="arch"){ old=ARCH_TEXT_TEXTURE; ARCH_TEXT_TEXTURE=tex; }
  else if(kind==="balloon"){ old=BALLOON_BANNER_ARTWORK; BALLOON_BANNER_ARTWORK=tex; }
  try{ return fn(); }
  finally{
    if(kind==="liping") LIPING_ARTWORK=old;
    else if(kind==="menxing") MENXING_ARTWORK=old;
    else if(kind==="daoqi") DAOQI_ARTWORK=old;
    else if(kind==="aboard") ABOARD_ARTWORK=old;
    else if(kind==="arch") ARCH_TEXT_TEXTURE=old;
    else if(kind==="balloon") BALLOON_BANNER_ARTWORK=old;
  }
}

var EB={
  version:"1.6.0 (2026-12-19)",

  /* 每帧推进 root 下面全部特效动画；有动画在跑时返回 true */
  update:function(root,now){
    if(!_ebEffectsOn) return false;
    var any=false, t=(now===undefined?performance.now():now), seen={};
    root.traverse(function(n){
      if(!n.userData) return;
      /* 克隆件的 userData.tick 会丢，靠 ebTickId 查回；同一 id
         一帧只跑一次，避免原件+克隆件把动画跑双倍速。注意 tick
         闭包绑的是原件的粒子，克隆件粒子不动——带动画的特效件
         建议逐个 EB 调用，不要 clone。 */
      var fn=n.userData.tick||
        (n.userData.ebTickId?_ebTickReg[n.userData.ebTickId]:null);
      if(!fn) return;
      var key=n.userData.ebTickId||fn;
      if(seen[key]) return;
      seen[key]=true;
      if(fn(t)) any=true;
    });
    return any;
  },
  /* 全局效果开关：EB.xiaoGuoKaiGuan(scene,false) 关光束/辉光/
     灯珠亮面/粒子/烟雾/彩纸并停特效动画，只看模型；传 true
     恢复，不传 on 直接切换。返回切换后的开关状态。每个新 3D
     页面都要有可见按钮调用它。 */
  xiaoGuoKaiGuan:function(root,on){ return _ebSetEffects(root,on); },
  setEffectsEnabled:function(root,on){ return _ebSetEffects(root,on); },
  effectsEnabled:function(){ return _ebEffectsOn; },
  /* 摆位小帮手：EB.fangZhi(件, x, y, z, 绕Y转角) 返回件本身 */
  fangZhi:function(g,x,y,z,ry){
    g.position.set(x||0,y||0,z||0);
    if(ry) g.rotation.y=ry;
    return g;
  },

  /* ---------- 结构：桁架 / 铝架 / 配件 ---------- */
  /* 铁桁架 200×200 单段，沿 X 轴、原点在段中心。定版长度见 EB.dingBanChiCun。
     正面不露头：弦杆孔齐平，默认不带外伸内插芯（core:true 才露芯，
     只给单段展示）；组装场景别开 core，立柱顶/梁端会伸钉子。 */
  tieHengJia200:function(o){
    o=_ebOpts(o,{len:2,light:false,core:false});
    return trussSegment(o.len,IRON_SECTION,"iron",o.light,o.core);
  },
  /* 铁桁架 20cm 方头，原点在立方中心 */
  tieHengJiaFangTou200:function(){ return ironCubeGroup(); },
  /* 铝架 400×400 单段，沿 X 轴、原点在段中心 */
  lvJia400:function(o){
    o=_ebOpts(o,{len:2,light:false});
    return trussSegment(o.len,ALU_SECTION,"alu",o.light);
  },
  /* 任意总长的桁架长段（自动分段拼接），type:"iron" 200铁 / "alu" 400铝 */
  hengJiaChangDuan:function(o){
    o=_ebOpts(o,{len:6,type:"alu"});
    return compTrussRun(o.len,o.type);
  },
  /* 竖起来的桁架立柱，原点在柱中心（摆位时 y 加 len/2） */
  hengJiaLiZhu:function(o){
    o=_ebOpts(o,{len:4,type:"alu"});
    return compTrussVertical(o.len,o.type);
  },
  lvJiaFangTao:function(){ return aluSleeve(); },          /* 方套 550×550×600，原点在套底 */
  lvJiaFanTou:function(){ return aluHinge(); },           /* 反头，高约 840，原点在底 */
  lvJiaDiZuoTieBan:function(){ return aluBase(); },       /* 底座铁板 800×800 */
  lvJiaHengDan:function(){ return aluTopBar(); },         /* 横担，拧在立柱顶端，+X 伸出挂葫芦 */
  shouLaHuLu:function(o){                                 /* 手拉葫芦，原点在上钩，链条朝下 */
    o=_ebOpts(o,{chainLen:0.34});
    return chainHoist(o.chainLen);
  },
  lvJiaXieZhiCheng:function(){ return aluSupport(); },    /* 斜支撑（铁横杆+铝斜杆） */
  lvJiaZhuanJiao400:function(){ return aluCorner(); },    /* 400 转角方头，原点在底面中心 */
  faLanPanLuoShuan:function(){ return flangeSet(); },     /* 法兰盘 Ø104 + 螺栓（展示摆法） */
  dengGou:function(){ return lightHook(); },              /* 灯钩 Ø60 扣环（展示摆法） */
  baoXianSheng:function(){ return safetyRope(); },        /* 保险绳 */
  peiZhongShaDai:function(){                              /* 配重沙袋 560×270，原点在地面 */
    var g=new THREE.Group(); sandbag(g,0,0.075,0,0); return g;
  },
  /* 龙门架（不带灯）：span 跨度、h 总高，也可 size:"6x12"（高x跨度）。
     常用七档 3x6/4x8/4x10/5x10/4x12/5x12/6x12。
     原点在跨度中心地面，userData.beamY 是横梁中心高 */
  longMenJia:function(o){
    o=_ebOpts(o,{span:12,h:5,size:null});
    var s=_ebSize(o.size); if(s){ o.h=s[0]; o.span=s[1]; }
    return compGantry(o.span,o.h);
  },
  /* 雷亚架通用框架/背景架：size:"12x6"（宽x高）直接调常用档
     6x4/8x4/10x5/12x6/16x6（5m 高=2+2+1m 顶层），也可传 w/h，
     或老参数 bays 跨数（每跨2m）/levels 层数（每层2m）；depth 进深。
     前排立杆在 z=0，架体和后斜撑朝 -Z，userData.W/H/bays */
  leiYaJia:function(o){
    o=_ebOpts(o,{bays:3,levels:2,depth:1.0,size:null,w:null,h:null});
    var s=_ebSize(o.size); if(s){ o.w=s[0]; o.h=s[1]; }
    if(o.w&&o.h) return compLayher(Math.round(o.w/2),Math.ceil(o.h/2),o.depth,o.h);
    return compLayher(o.bays,o.levels,o.depth);
  },
  /* 单独雷亚架：size:"4x2x4"（宽x深x高，深固定2）调常用六档
     2x2x2/2x2x4/4x2x2/4x2x4/6x2x4/6x2x6，也可传 bays/levels；
     不传默认单跨单层 2×2×2 带脚手板 */
  leiYaJiaDanKua:function(o){
    o=_ebOpts(o,{bays:1,levels:1,size:null});
    if(o.size){
      var p=String(o.size).toLowerCase().split("x");
      if(p.length>=3){ o.bays=Math.max(1,Math.round(parseFloat(p[0])/2));
        o.levels=Math.max(1,Math.round(parseFloat(p[2])/2)); }
    }
    return _ebPreview(buildLayherStandalone(o.bays,o.levels),o);
  },
  leiYaJiaDanDu:function(o){ return EB.leiYaJiaDanKua(o); },  /* 单独雷亚架别名 */
  leiYaJiaSanKuaDaPing:function(o){ o=o||{}; return _ebPreview(buildLayherLED(o.theme),o); },/* 三跨两层+6×3大屏，theme 选背景色系 */

  /* ---------- 舞台 / 合唱台阶 ---------- */
  /* 舞台本体：w×d、h 只用 0.4/0.7、color red/grey/blue。
     ramp/steps: "none"/"left"/"right"/"front"，斜坡另有 "frontSteps"
     （正面斜坡收窄居中、两边留踏步）。原点在台面中心地面，正面朝 +Z */
  wuTai:function(o){
    o=_ebOpts(o,{w:10,d:5,h:0.7,color:"red",ramp:"none",steps:"none",pvcBand:false});
    return _ebStrip(compStageGroup(o.w,o.d,o.h,o.color,o.ramp,o.steps),o);
  },
  /* 独立斜坡：斜面 1m，高端在 z=0、坡脚朝 +Z，w 为斜坡宽度 */
  wuTaiXiePo:function(o){
    o=_ebOpts(o,{h:0.7,color:"red",w:1.0,pvcBand:false});
    return makeRamp(o.h,stageMat(o.color),o.w,!!o.pvcBand);
  },
  /* 独立踏步：宽 1m，贴台边在 z=0、踏步朝 +Z 伸出，级数随台高 */
  wuTaiTaBu:function(o){
    o=_ebOpts(o,{h:0.7,color:"red"});
    return makeSteps(o.h,stageMat(o.color));
  },
  /* 合唱台阶三层：len 6/10/20，color red/grey，正面朝 +Z */
  heChangTaiJie:function(o){
    o=_ebOpts(o,{len:6,color:"red"});
    return _ebPreview(buildChoirSteps(o.len,o.color),o);
  },
  /* PVC 立体字：text 实际文字、h 字高、color white/red/gold/blue/
     black/grey 或十六进制、thickness 板厚；spacing 字距（米），
     totalW 传了按整排总宽自动摊字距。原点在整排中心，字背
     z=0、字面朝 +Z，userData.width/height 为实际宽高 */
  pvcLiTiZi:function(o){
    o=_ebOpts(o,{text:"立体字",h:0.45,color:"white",thickness:0.02,
                 spacing:null,totalW:null});
    return pvcLettersGroup(o.text,o.h,o.color,o.thickness,o.spacing,o.totalW);
  },
  /* 把立体字贴到 1m 斜面斜坡局部坐标：h 台高 0.4/0.7，t 字中心
     在斜面位置（0 高端、1 坡脚，默认 0.52），x 横向偏移。
     之后再把组平移到斜坡在场景里的位置 */
  pvcTieXiePo:function(letters,o){
    o=_ebOpts(o,{h:0.7,t:0.52,x:0});
    return pvcMountOnRamp(letters,o.h,o.t,o.x);
  },

  /* ---------- LED 屏 ---------- */
  /* LED 背景贴图（异形屏/弧形屏/冰屏自己贴面时用）：w/h 屏面米数
     定比例与 500×500 拼接线，theme 七套色系（默认红金），
     seams:false 不要拼接线。返回 THREE.Texture，带缓存 */
  ledBeiJing:function(o){
    o=_ebOpts(o,{w:6,h:3,theme:"hongjin",seams:true});
    return ledThemeTex(o.w,o.h,o.theme,o.seams);
  },
  /* 七套色系清单：[[键, 中文名], ...]，做页面色系按钮直接用 */
  ledSeXi:function(){
    return LED_THEME_KEYS.map(function(k){ return [k,LED_THEMES[k].name]; });
  },
  /* LED 屏体：bottom 为屏下沿高度；texture 指定图 > color 纯色块 >
     theme 色系绚丽背景（都不传默认红金庆典）。屏面在 z≈0 朝 +Z */
  ledPing:function(o){
    o=_ebOpts(o,{w:6,h:3,bottom:0,color:null,texture:null,theme:"hongjin"});
    return compLedScreen(o.w,o.h,o.bottom,
      {color:o.color,texture:o.texture,theme:o.theme});
  },
  /* 黑色 LED 专用背架：ground 为底脚所在高度，groups 立架组数（不传按宽度自动） */
  ledBeiJia:function(o){
    o=_ebOpts(o,{w:6,h:3,bottom:0.18,ground:0,groups:null});
    return compLedBackFrame(o.w,o.h,o.bottom,o.ground,o.groups||undefined);
  },
  /* LED 主屏整组：support "back" 黑色背架（默认）/ "layher" 雷亚架（大屏）。
     摆舞台后面时 bottom 传台面高、屏下沿从台面起，架体贴舞台后沿。
     没指定贴图时 theme 定屏面色系（默认红金），主副屏传同一套 */
  ledZhuPing:function(o){
    o=_ebOpts(o,{w:6,h:3,bottom:0.18,ground:0,support:"back",color:null,texture:null,
                 theme:"hongjin",layherLevels:2,layherDepth:1.0});
    var g=new THREE.Group();
    if(o.support==="layher"){
      var frame=compLayher(Math.max(2,Math.round(o.w/2)),o.layherLevels,o.layherDepth);
      frame.position.z=-0.35; g.add(frame);
    }else g.add(compLedBackFrame(o.w,o.h,o.bottom,o.ground));
    g.add(compLedScreen(o.w,o.h,o.bottom,
      {color:o.color,texture:o.texture,theme:o.theme}));
    return g;
  },
  /* 舞台副屏 1×4 竖屏+小背架：原点在所站平面（放台面就把组 y 设成台高） */
  ledFuPing1x4:function(o){
    o=_ebOpts(o,{w:1,h:4,bottom:0.08,ground:0,color:null,texture:null,theme:"hongjin"});
    var g=new THREE.Group();
    g.add(compLedBackFrame(o.w,o.h,o.bottom,o.ground,2));
    g.add(compLedScreen(o.w,o.h,o.bottom,
      {color:o.color,texture:o.texture,theme:o.theme}));
    return g;
  },

  /* ---------- 灯光 ---------- */
  /* 摇头光束灯（场景轻量版，开灯）：tilt 负=冲天、正=打地，pan 支架水平转角，
     beamLen 光束长（定版 5.7 渐隐）。原点在底座底，光束朝 +Z */
  guangShuDeng:function(o){
    o=_ebOpts(o,{color:"warmwhite",beamLen:5.7,tilt:-0.7,pan:0});
    return compBeamFixture(o.color,o.beamLen,o.tilt,o.pan);
  },
  /* 光束灯单台细节版（显示屏/提手/散热环），on:false 关灯。近景特写用 */
  guangShuDengDanTai:function(o){
    o=_ebOpts(o,{on:true,color:"warmwhite"});
    return _ebPreview(buildBeamLight(o.on,o.color),o);
  },
  /* 一排光束灯发散编排：一半冲天发散、一半低扫地面，不平行打一个方向 */
  guangShuDengYiPai:function(o){
    o=_ebOpts(o,{count:8,spacing:1.0,color:"warmwhite",beamLen:5.7});
    var g=new THREE.Group();
    for(var i=0;i<o.count;i++){
      var aim=beamAim(i,o.count);
      var f=compBeamFixture(o.color,o.beamLen,aim.sky?aim.tilt:0.13,aim.yaw);
      f.position.set((i-(o.count-1)/2)*o.spacing,0,0);
      g.add(f);
    }
    return g;
  },
  /* LED 帕灯（场景版）：只亮灯珠、无光束，本地灯头朝 +Z；
     场景里摆位时把灯头转朝舞台打面光（龙门架组件已转好），
     tilt 为下俯角。原点在灯筒中心，灯钩在 y≈+0.30 */
  paDeng:function(o){
    o=_ebOpts(o,{color:"warmwhite",tilt:0.52});
    return compParFixture(o.color,o.tilt);
  },
  /* 帕灯挂 400 横梁的细节版（带 1m 梁段），on:false 关灯 */
  paDengDaiLiang:function(o){
    o=_ebOpts(o,{on:true,color:"warmwhite"});
    return _ebPreview(buildParLight(o.on,o.color),o);
  },
  /* 龙门架+灯光组件：size 定版五档 "7x12"/"7x14"/"7x16"/"7x18"/
     "7x20"（高x跨度，作者 2026-12-18 定：10 米以内档位删除、
     高度统一 7 米、最大跨度 20 米），场景特殊尺寸仍可直接传
     span/h。真实摆法：光束灯每 2 米 1 台（约一半冲天发散、
     其余陡下俯打地面）、帕灯每米 2 台灯头朝舞台（-Z）下俯
     打面光、只亮灯珠，默认暖白；aimBack:true 时光束朝 -Z
     （架子在台口、光往台上打）。userData.beamCount / parCount
     是实际灯数（12m 6+24 … 20m 10+40） */
  longMenJiaDengGuang:function(o){
    o=_ebOpts(o,{span:12,h:7,size:null,beamColor:"warmwhite",parColor:"warmwhite",aimBack:false});
    var s=_ebSize(o.size); if(s){ o.h=s[0]; o.span=s[1]; }
    return compLightingRig(o.span,o.h,o.beamColor,o.parColor,o.aimBack);
  },

  /* U 形灯光架+灯光整套（「歌唱祖国」舞台抽出，2026-12-18 入库）：
     背面横梁连左右纵梁围三面、开口朝 +Z，默认宽 15/纵梁 8/高 6
     （推算），w/h/d 可调灯数自动排；背面金黄黄绿光束交叉冲天
     +4 台陡打台面+暖白帕灯一排，纵梁帕灯朝舞台+光束冲天，
     立柱紫粉帕灯+前端红光束向外。lights:false 只留架体。
     原点占地中心地面，userData.beamCount/parCount/beamY */
  uXingDengGuangJia:function(o){ return compURig(o); },
  /* 3m 灯光立柱+帕灯（同场台面分屏间的立柱）：400 铝架 3m+
     底座铁板，帕灯竖排 5 台朝观众只亮灯珠，color 可调
     （默认紫粉 purple，内侧黄绿传 green）；h/count/base 可调，
     原点柱底中心 */
  dengGuangLiZhu3m:function(o){ return compParColumn(o); },
  /* 帕灯三脚升降灯光架（2026-12-18 作者参考图入库）：黑色三脚
     支架+手摇升降立杆，横杆 1.6m 上 4 台银筒帕灯下 4 台黑
     LED 帕灯朝 +Z 只亮灯珠，color 默认暖白、height 默认 2.5，
     on:false 关灯；原点支架中心地面，userData.parCount=8 */
  paDengDengGuangJia:function(o){ return compParStand(o); },

  /* 追光灯：三脚架长镜筒朝 +Z，on:false 只看机器，beamLen 光束长；
     光束、辉光和镜头亮面跟全局效果开关 */
  zhuiGuangDeng:function(o){
    o=_ebOpts(o,{on:true,beamLen:4.2,color:0xffe2b8});
    return _ebPreview(buildFollowSpot(o.on,o.beamLen,o.color),o);
  },

  /* ---------- 音响 ---------- */
  xianZhenLuoDi:function(){ return compLineGround(); },   /* 落地线阵：低音炮底座+4只朝外弧，朝 +Z */
  xianZhenDiaoGua:function(o){                            /* 线阵吊挂 4 只，topY 为吊架高度 */
    o=_ebOpts(o,{topY:3.05});
    return compLineFlown(o.topY);
  },
  quanPinYinXiang:function(){ return compFullRange(); },  /* 单15寸全频，直接落地，朝 +Z */
  fanTingYinXiang:function(){ return compMonitor(); },    /* 楔形返听，斜面朝 +Z；放台前对演员转 PI */
  yinXiangZuHe:function(o){                               /* kind: ground/flown/full 成套组合 */
    o=_ebOpts(o,{kind:"ground"});
    return _ebPreview(buildCompAudio(o.kind),o);
  },
  huaTongJia:function(o){ return _ebPreview(buildMicStand(),o); }, /* 斜杆话筒架+动圈话筒，话筒头朝 +Z */

  /* ---------- 展陈广告（画面默认空白，texture 传图替换） ---------- */
  liPingZhanJia:function(o){                              /* 美式丽屏 80 宽，h 1.8/2.0 */
    o=_ebOpts(o,{h:1.8,texture:null});
    return _ebArtwork("liping",o.texture,function(){ return _ebPreview(buildLiping(o.h),o); });
  },
  menXingZhanJia:function(o){                             /* 门型展架 80×180 白色圆弧角 */
    o=_ebOpts(o,{texture:null});
    return _ebArtwork("menxing",o.texture,function(){ return _ebPreview(buildMenxing(),o); });
  },
  zhuShuiDaoQi5m:function(o){                             /* 5m 注水道旗，旗面 1.2×3.5 */
    o=_ebOpts(o,{texture:null});
    return _ebArtwork("daoqi",o.texture,function(){ return _ebPreview(buildDaoqi(),o); });
  },
  aZiBan2x1:function(o){                                  /* A字板 2×1 双面同图 */
    o=_ebOpts(o,{texture:null});
    return _ebArtwork("aboard",o.texture,function(){ return _ebPreview(buildABoard(),o); });
  },
  qiGongMen12m:function(o){                               /* 红色气拱门跨度12高6，texture 为弧面文字带 */
    o=_ebOpts(o,{texture:null});
    return _ebArtwork("arch",o.texture,function(){ return _ebPreview(buildArch(),o); });
  },
  kongPiao:function(o){                                   /* 空飘：Ø1.5 灯笼气球+8m条幅+5m绳 */
    o=_ebOpts(o,{texture:null});
    return _ebArtwork("balloon",o.texture,function(){ return _ebPreview(buildBalloon(),o); });
  },
  yingBinPai:function(o){                                 /* 金框迎宾牌，牌面留空，texture 替换 */
    o=_ebOpts(o,{texture:null});
    return _ebPreview(buildWelcomeSign(o.texture),o);
  },
  yiLaBao:function(o){                                    /* 易拉宝 80×200，画面留空 */
    o=_ebOpts(o,{texture:null});
    return _ebPreview(buildRollupBanner(o.texture),o);
  },
  xZhanJia:function(o){                                   /* X展架 80×180，画面留空 */
    o=_ebOpts(o,{texture:null});
    return _ebPreview(buildXBannerStand(o.texture),o);
  },
  cuXiaoTai:function(o){                                  /* 椭圆促销台+眉头，围挡/眉头留空 */
    o=_ebOpts(o,{texture:null,headerTexture:null});
    return _ebPreview(buildPromoCounter(o.texture,o.headerTexture),o);
  },

  /* ---------- 家具场地 ---------- */
  changTiaoZhuo:function(o){                              /* 红长条桌，len 1.2（默认）/1.8，60宽75高 */
    o=_ebOpts(o,{len:1.2});
    return _ebPreview(buildLongTable(o.len),o);
  },
  yuanZhuo180:function(o){                                /* Ø180 圆桌+10椅+餐具，chairColor red/white */
    o=_ebOpts(o,{chairColor:"red"});
    return _ebPreview(buildRoundTable(o.chairColor),o);
  },
  /* 贵宾椅：red 红椅套白蝴蝶结 / white 白椅套红蝴蝶结。
     靠背在 -Z、人面朝 +Z；观众席面朝舞台时按舞台方向转 */
  guiBinYi:function(o){
    o=_ebOpts(o,{color:"red"});
    return vipChairGroup(o.color);
  },
  suLiaoDeng:function(o){                                 /* 无靠背塑料凳，red/blue */
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildPlasticStool(o.color),o);
  },
  danRenShaFa:function(o){ return _ebPreview(buildSofa(),o); },        /* 单人会议沙发奶白色 */
  yanJiangTai:function(o){                                /* 演讲台，finish wood/white */
    o=_ebOpts(o,{finish:"wood"});
    return _ebPreview(buildLectern(o.finish),o);
  },
  zhangPeng3x3:function(o){ return _ebPreview(buildTent33(),o); },     /* 红 3×3 折叠帐篷 */
  pengFang:function(o){ return _ebPreview(buildMarquee(),o); },         /* 白篷房一跨（跨度6×一跨3） */
  tieMaHuLan:function(o){                                 /* 铁马连排，count 片数（单片约2.0×1.1） */
    o=_ebOpts(o,{count:2});
    var g=new THREE.Group();
    for(var i=0;i<o.count;i++){
      var u=barrierUnit();
      u.position.x=(i-(o.count-1)/2)*2.07;
      g.add(u);
    }
    return g;
  },
  yiMiXian:function(o){                                   /* 一米线连排：count 根、spacing 柱距、color red/blue */
    o=_ebOpts(o,{count:4,spacing:1.5,color:"red"});
    return _ebPreview(buildStanchion(o.color,o.count,o.spacing),o);
  },
  peiDianXiang:function(o){ return _ebPreview(buildDistro(),o); },     /* 活动配电柜 */
  guoXianBan:function(o){                                 /* 过线板连排，count 块（单块1.0m） */
    o=_ebOpts(o,{count:2});
    var g=new THREE.Group();
    for(var i=0;i<o.count;i++){
      var u=cableRampUnit();
      u.position.x=(i-(o.count-1)/2)*1.05;
      g.add(u);
    }
    return g;
  },
  hangKongXiang:function(o){                              /* 航空箱，默认 88×58×68 含脚轮 */
    o=_ebOpts(o,{w:0.88,d:0.58,bodyH:0.58});
    return buildFlightCase(o.w,o.d,o.bodyH,0.10,true);
  },
  baZhuoBaYi:function(o){                                 /* 一桌两椅，color 椅面 red/blue/white/black/十六进制 */
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildBarSet(o.color),o);
  },
  zheYangSan:function(o){                                 /* Ø2.9 八骨遮阳伞，color red/blue/white/green/十六进制 */
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildParasol(o.color),o);
  },
  /* 市集摊位 2×1.2×2.2m：浅木 X 架+平顶篷+背景布+前长条桌，正面 +Z。
     color 篷布色（默认 yellow），tableColor 桌布色（默认深蓝），
     stripe:true 绿白条纹篷布+绿桌布，back:false 不挂背景布；前檐留空 */
  shiJiTanWei:function(o){
    o=_ebOpts(o,{color:"yellow",tableColor:null,stripe:false,back:true});
    return _ebPreview(buildMarketStall(o.color,o.tableColor,o.stripe,o.back),o);
  },
  /* 人字顶帐篷 3×3m：边高2.0 顶高2.8，前后三角敞开无山墙封布、篷布双面、四立柱、四边短垂边，
     正面 +Z；color 默认 cream 米白，可 white/red/blue/十六进制 */
  renZiDingZhangPeng:function(o){
    o=_ebOpts(o,{color:"cream"});
    return _ebPreview(buildGableTent(o.color),o);
  },

  /* ---------- 特效设备（on:false 只看机器；动画走 EB.update） ---------- */
  yanWuJi:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildFogMachine(o.on),o); },
  ganBingJi:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildDryIce(o.on),o); },
  paoPaoJi:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildBubble(o.on),o); },
  xueHuaJi:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildSnow(o.on),o); },
  lengYanHuo:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildSpark(o.on),o); },  /* 电子冷焰火，无光柱 */
  co2QiZhu:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildCO2(o.on),o); },      /* CO2气柱，无光柱无气瓶 */
  liPao:function(o){ o=_ebOpts(o,{on:true}); return _ebPreview(buildConfetti(o.on),o); },
  /* 彩烟机：color red/blue/green/yellow/purple/pink/orange 或
     十六进制，h 烟柱总高（默认 4m），paper:false 只留彩烟；
     无光柱，动画走 EB.update，全局效果开关可一键关 */
  caiYanJi:function(o){
    o=_ebOpts(o,{on:true,color:"red",h:4,paper:true});
    return _ebPreview(buildColorSmoke(o.on,o.color,o.h,o.paper),o);
  },

  /* ---------- 仪式氛围 ---------- */
  /* 启动球：color 发光颜色 gold（默认金黄）/red/blue/purple/white/
     green 或十六进制，scale 整体缩放，on:false 不点亮；正面铭牌
     朝 +Z 观众面、留空无字，发光核心跟全局效果开关 */
  qiDongQiu:function(o){
    o=_ebOpts(o,{color:"gold",scale:1,on:true});
    var g=_ebPreview(buildLaunchBall(o.color,o.on),o);
    if(o.scale!==1) g.scale.setScalar(o.scale);
    return g;
  },
  /* 剪彩套装：width 两金立柱距离（默认 2.2m），color 绸带颜色
     red（默认）/blue/purple/gold 或十六进制；绸花和剪刀朝 +Z */
  jianCaiTaoZhuang:function(o){
    o=_ebOpts(o,{width:2.2,color:"red"});
    return _ebPreview(buildRibbonCutting(o.width,o.color),o);
  },
  /* 推杆启动台：count 推杆数（默认 3），深色斜面台座 1.2×0.5×0.9，
     正面空白铭牌朝 +Z、留空无字 */
  tuiGanQiDongTai:function(o){
    o=_ebOpts(o,{count:3});
    return _ebPreview(buildLeverPodium(o.count),o);
  },
  /* 揭牌架：color 绸布颜色 red（默认）/blue/purple/gold 或十六进制；
     1.2×0.6 深色金边牌匾留空，牌面朝 +Z */
  jiePaiJia:function(o){
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildPlaqueStand(o.color),o);
  },
  /* 香槟塔：layers 默认 4，垂布圆桌+宽口杯方阵，轻量透明杯 */
  xiangBinTa:function(o){
    o=_ebOpts(o,{layers:4});
    return _ebPreview(buildChampagneTower(o.layers),o);
  },
  banJiangTai:function(o){                                /* 一二三名颁奖台，名次牌留空 */
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildAwardsPodium(o.color),o);
  },
  huaLan:function(o){                                     /* 开业花篮，固定花叶分布，贺卡留空 */
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildFlowerBasket(o.color),o);
  },
  dianJiShi:function(o){ return _ebPreview(buildFoundationStone(),o); }, /* 花岗岩奠基石，碑面留空 */
  hongDiTan:function(o){                                  /* 红地毯 length 沿 Z、width 沿 X，前端 +Z */
    o=_ebOpts(o,{length:10,width:2});
    return _ebPreview(buildRedCarpet(o.length,o.width),o);
  },
  luoMaZhu:function(o){                                   /* 罗马柱 height 默认1.5，color white/cream/gold/grey */
    o=_ebOpts(o,{height:1.5,color:"white"});
    return _ebPreview(buildRomanColumn(o.height,o.color),o);
  },
  qiQiuLian:function(o){                                  /* 气球链拱门，color red/blue/pink/purple/gold/mixed */
    o=_ebOpts(o,{color:"red"});
    return _ebPreview(buildBalloonChain(o.color),o);
  },

  /* ---------- 2026-12-18 新增八件（作者同意入库，Muse 自己生成） ---------- */
  /* 签到拍照墙：200 铁桁架+空白喷绘面（默认米白）+前置红地毯，
     默认 3x2.4m 推算待确认；texture 传签到画面，carpet:false 不要地毯。
     原点墙中心地面，正面 +Z */
  qianDaoPaiZhaoQiang:function(o){
    o=_ebOpts(o,{w:3,h:2.4,color:undefined,texture:null,carpet:true});
    return _ebPreview(buildPhotoWall(o.w,o.h,o),o);
  },
  /* 液晶电视移动支架：inch 55（默认）/65/75，双立柱推车架+
     设备托盘+四万向轮，屏幕空白、texture 传内容；原点支架中心地面 */
  yeJingDianShiZhiJia:function(o){
    o=_ebOpts(o,{inch:55,texture:null});
    return _ebPreview(buildTvStand(o.inch,o.texture),o);
  },
  /* 围挡：彩钢板 2x2m 一片连排，count 片数（默认 3），
     color blue（默认）/grey/white/green，后三角撑+沙袋；原点连排中心地面 */
  weiDang:function(o){
    o=_ebOpts(o,{count:3,color:"blue"});
    return _ebPreview(buildHoarding(o.count,o.color),o);
  },
  /* 洽谈桌椅：Ø80 小圆桌+4 把洽谈椅，color white（默认）/black/grey */
  qiaTanZhuoYi:function(o){
    o=_ebOpts(o,{color:"white"});
    return _ebPreview(buildMeetingSet(o.color),o);
  },
  /* 激光灯：全彩扇面细束扫动，on:false 只看机器；光束朝 +Z 抬头，
     跟全局效果开关，动画走 EB.update */
  jiGuangDeng:function(o){
    o=_ebOpts(o,{on:true});
    return _ebPreview(buildLaser(o.on),o);
  },
  /* 频闪灯：LED 爆闪面板朝 +Z，一阵爆闪一阵停；跟全局效果开关 */
  pinShanDeng:function(o){
    o=_ebOpts(o,{on:true});
    return _ebPreview(buildStrobe(o.on),o);
  },
  /* 投影幕：快装折叠幕 inch 100/120（默认）/150，空白白幕 texture 传图；
     默认带投影机三脚支架和投影光（projector:false 不要，on:false 关光），
     原点幕面中心地面、投影机在 +Z 约 3.1m */
  touYingMu:function(o){
    o=_ebOpts(o,{inch:120,texture:null,projector:true,on:true});
    return _ebPreview(buildProjectorScreen(o.inch,o),o);
  },
  /* 调音台+设备机柜：16 路台架航空箱+机柜（时序电源/无线/均衡/功放），
     面板朝 +Z 操作者 */
  tiaoYinTai:function(o){ return _ebPreview(buildMixerSet(),o); },
  /* 调光台（灯光控台，2026-12-18 作者同意入库）：双触摸屏+
     12 路推杆+总控+6 编码器+航空箱底座，约 1x0.7x1m 推算待确认；
     on:false 关屏，面板朝 +Z 灯光师，原点箱体中心地面 */
  tiaoGuangTai:function(o){
    o=_ebOpts(o,{on:true});
    return _ebPreview(buildLightingConsole(o.on),o);
  },

  /* ---------- 常用组合 ---------- */
  /* 桁架+喷绘：size 常用十一档（高x宽）2x3/2.5x3/3x4/3x5/3x6/
     3.5x6/4x6/3.5x8/4x8/4x10/5x10，或直接 w/h；texture 画面图，
     color 纯色（默认纯红）。4m 以内无中立柱，正面无扎带透出 */
  hengJiaPenHui:function(o){
    o=_ebOpts(o,{w:5,h:3,size:null,color:null,texture:null});
    var s=_ebSize(o.size); if(s){ o.h=s[0]; o.w=s[1]; }
    return compBanner(o.w,o.h,{color:o.color,texture:o.texture});
  },

  /* ---------- 2026-12-19 新增七件（定版单） ---------- */
  /* 铝架喷绘大棚：默认长30×宽20×高12m、檐高8.5推算，人字顶，
     四角4根立柱长边中间不加，顶喷绘+两端三角喷绘、四周不围；
     两端三角横杠也是铝架；texture 传顶布图。
     原点占地中心地面、长边沿X */
  daPeng:function(o){ o=o||{}; return _ebPreview(buildDaPeng(o),o); },
  /* 控台全套：3×3帐篷+调音台+调光台+贵宾椅2+配电箱，不带围挡，
     +Z朝舞台；tent:false 去帐篷，hoarding:true 加围挡 */
  kongTaiQuanTao:function(o){ o=o||{}; return _ebPreview(buildKongTai(o),o); },
  /* 标准展位3×3×3：桁架+喷绘背景+喷绘顶布+眉头，内2.4桌+贵宾椅2 */
  biaoZhunZhanWei:function(o){ o=o||{}; return _ebPreview(buildZhanWei(o),o); },
  /* 签到区：5×3红喷绘背景+1.8长条桌+贵宾椅2，carpet:true 加红地毯 */
  qianDaoQu:function(o){ o=o||{}; return _ebPreview(buildQianDaoQu(o),o); },
  /* 面光灯COB：四叶遮光板，color 默认暖白，on:false 关灯 */
  mianGuangDeng:function(o){
    o=_ebOpts(o,{on:true,color:"warmwhite"});
    return _ebPreview(buildMianGuangDeng(o.on,o.color),o);
  },
  /* 摇头图案灯：图案光锥+投射光斑，color 默认暖白 */
  tuAnDeng:function(o){
    o=_ebOpts(o,{on:true,color:"warmwhite"});
    return _ebPreview(buildTuAnDeng(o.on,o.color),o);
  },
  /* 染色灯蜂眼摇头：19珠宽角染色，color 默认暖白 */
  ranSeDeng:function(o){
    o=_ebOpts(o,{on:true,color:"warmwhite"});
    return _ebPreview(buildRanSeDeng(o.on,o.color),o);
  }
};

/* 定版尺寸速查（作者逐项定，改规格先改这里和对应实现） */
EB.dingBanChiCun={
  tieHengJia200:[0.5,0.7,1,1.5,2,2.5,3,3.5,4],
  lvJia400:[0.5,1,1.5,2,2.5,3,3.5,4],
  wuTaiGao:[0.4,0.7],
  wuTaiYanSe:["red","grey","blue"],
  hengJiaPenHui:["2x3","2.5x3","3x4","3x5","3x6","3.5x6","4x6","3.5x8","4x8","4x10","5x10"], /* 高x宽 */
  longMenJia:["3x6","4x8","4x10","5x10","4x12","5x12","6x12"],         /* 高x跨度，不带灯 */
  longMenJiaDengGuang:["7x12","7x14","7x16","7x18","7x20"],             /* 高x跨度，带灯统一高7m */
  leiYaJiaBeiJingJia:["6x4","8x4","10x5","12x6","16x6"],               /* 宽x高，EB.leiYaJia({size}) */
  leiYaJiaDanDu:["2x2x2","2x2x4","4x2x2","4x2x4","6x2x4","6x2x6"],   /* 宽x深x高，EB.leiYaJiaDanKua({size}) */
  heChangTaiJie:[6,10,20],
  ledFuPing:"1x4",
  ledSeXi:["hongjin","lanzi","lanqing","lvjin","fenzi","chenghong"], /* 红金(默认)/蓝紫/蓝青/绿金/粉紫/橙红 */
  ledMoRenSeXi:"hongjin",
  daPeng:"30x20x12",          /* 长x宽x高，EB.daPeng 默认（作者2026-12-19定） */
  biaoZhunZhanWei:"3x3x3",    /* 宽x深x高，内2.4桌+贵宾椅2 */
  qianDaoQu:"5x3"             /* 背景宽x高，1.8桌+贵宾椅2 */
};

/* 组件清单：[调用名, 中文名, 分类]。中文名同时注册成别名，EB["舞台"] 也能调 */
EB.qingDan=[
  ["tieHengJia200","铁桁架200","结构"],["tieHengJiaFangTou200","铁桁架方头200","结构"],
  ["lvJia400","铝架400","结构"],["hengJiaChangDuan","桁架长段","结构"],
  ["hengJiaLiZhu","桁架立柱","结构"],["lvJiaFangTao","铝架方套","结构"],
  ["lvJiaFanTou","铝架反头","结构"],["lvJiaDiZuoTieBan","铝架底座铁板","结构"],
  ["lvJiaHengDan","铝架横担","结构"],["shouLaHuLu","手拉葫芦","结构"],
  ["lvJiaXieZhiCheng","铝架斜支撑","结构"],["lvJiaZhuanJiao400","铝架转角400","结构"],
  ["faLanPanLuoShuan","法兰盘螺栓","结构"],["dengGou","灯钩","结构"],
  ["baoXianSheng","保险绳","结构"],["peiZhongShaDai","配重沙袋","结构"],
  ["longMenJia","龙门架","结构"],["leiYaJia","雷亚架","结构"],
  ["leiYaJiaDanKua","雷亚架单跨","结构"],["leiYaJiaSanKuaDaPing","雷亚架三跨大屏","结构"],
  ["wuTai","舞台","舞台"],["wuTaiXiePo","舞台斜坡","舞台"],
  ["wuTaiTaBu","舞台踏步","舞台"],["heChangTaiJie","合唱台阶","舞台"],
  ["pvcLiTiZi","PVC立体字","舞台"],
  ["ledPing","LED屏","LED"],["ledBeiJia","LED背架","LED"],
  ["ledZhuPing","LED主屏","LED"],["ledFuPing1x4","LED副屏1x4","LED"],
  ["guangShuDeng","光束灯","灯光"],["guangShuDengDanTai","光束灯单台","灯光"],
  ["guangShuDengYiPai","光束灯一排","灯光"],["paDeng","帕灯","灯光"],
  ["paDengDaiLiang","帕灯带梁","灯光"],["longMenJiaDengGuang","龙门架灯光","灯光"],
  ["uXingDengGuangJia","U形灯光架","灯光"],["dengGuangLiZhu3m","3m灯光立柱","灯光"],
  ["paDengDengGuangJia","帕灯灯光架","灯光"],["jiGuangDeng","激光灯","灯光"],
  ["pinShanDeng","频闪灯","灯光"],["tiaoGuangTai","调光台","灯光"],
  ["xianZhenLuoDi","线阵落地","音响"],["xianZhenDiaoGua","线阵吊挂","音响"],
  ["quanPinYinXiang","全频音响","音响"],["fanTingYinXiang","返听音响","音响"],
  ["yinXiangZuHe","音响组合","音响"],["zhuiGuangDeng","追光灯","灯光"],
  ["huaTongJia","话筒架","音响"],["tiaoYinTai","调音台","音响"],
  ["liPingZhanJia","丽屏展架","展陈"],["menXingZhanJia","门型展架","展陈"],
  ["zhuShuiDaoQi5m","注水道旗5m","展陈"],["aZiBan2x1","A字板2x1","展陈"],
  ["qiGongMen12m","气拱门12m","展陈"],["kongPiao","空飘","展陈"],
  ["yingBinPai","迎宾牌","展陈"],["yiLaBao","易拉宝","展陈"],
  ["xZhanJia","X展架","展陈"],["cuXiaoTai","促销台","展陈"],
  ["qianDaoPaiZhaoQiang","签到拍照墙","展陈"],["yeJingDianShiZhiJia","液晶电视支架","展陈"],
  ["touYingMu","投影幕","展陈"],
  ["changTiaoZhuo","长条桌","家具场地"],["yuanZhuo180","圆桌180","家具场地"],
  ["guiBinYi","贵宾椅","家具场地"],["suLiaoDeng","塑料凳","家具场地"],
  ["danRenShaFa","单人沙发","家具场地"],["yanJiangTai","演讲台","家具场地"],
  ["zhangPeng3x3","帐篷3x3","家具场地"],["pengFang","篷房","家具场地"],
  ["tieMaHuLan","铁马护栏","家具场地"],["yiMiXian","一米线","家具场地"],
  ["peiDianXiang","配电箱","家具场地"],["guoXianBan","过线板","家具场地"],
  ["hangKongXiang","航空箱","家具场地"],["baZhuoBaYi","吧桌吧椅","家具场地"],
  ["zheYangSan","遮阳伞","家具场地"],["shiJiTanWei","市集摊位","家具场地"],["renZiDingZhangPeng","人字顶帐篷","家具场地"],
  ["weiDang","围挡","家具场地"],["qiaTanZhuoYi","洽谈桌椅","家具场地"],
  ["yanWuJi","烟雾机","特效"],["ganBingJi","干冰机","特效"],
  ["paoPaoJi","泡泡机","特效"],["xueHuaJi","雪花机","特效"],
  ["lengYanHuo","冷焰火","特效"],["co2QiZhu","CO2气柱","特效"],
  ["liPao","礼炮","特效"],["caiYanJi","彩烟机","特效"],
  ["qiDongQiu","启动球","仪式氛围"],["jianCaiTaoZhuang","剪彩套装","仪式氛围"],
  ["tuiGanQiDongTai","推杆启动台","仪式氛围"],["jiePaiJia","揭牌架","仪式氛围"],
  ["xiangBinTa","香槟塔","仪式氛围"],["banJiangTai","颁奖台","仪式氛围"],
  ["huaLan","花篮","仪式氛围"],["dianJiShi","奠基石","仪式氛围"],
  ["hongDiTan","红地毯","仪式氛围"],["luoMaZhu","罗马柱","仪式氛围"],
  ["qiQiuLian","气球链","仪式氛围"],
  ["hengJiaPenHui","桁架喷绘","组合"],
  ["daPeng","铝架喷绘大棚","组合"],["kongTaiQuanTao","控台全套","组合"],
  ["biaoZhunZhanWei","标准展位3x3","展陈"],["qianDaoQu","签到区","组合"],
  ["mianGuangDeng","面光灯","灯光"],["tuAnDeng","摇头图案灯","灯光"],
  ["ranSeDeng","染色灯","灯光"]
];
EB.qingDan.forEach(function(c){ EB[c[1]]=EB[c[0]]; });
EB.zongShu=EB.qingDan.length;   /* 组件总数：2026-12-19 新增大棚/控台全套/标准展位/签到区/面光灯/图案灯/染色灯后共 108 件 */
var EventBuild3D=EB;

/* ---------- English aliases (for international users) ----------
   Every component is also callable by an English name: EB.stage(), EB.ledMainScreen(), ...
   Pinyin names and Chinese aliases keep working. */
(function(){
  var en={
    tieHengJia200:"steelTruss200", tieHengJiaFangTou200:"steelTrussCube200",
    lvJia400:"aluTruss400", hengJiaChangDuan:"trussLongSection", hengJiaLiZhu:"trussColumn",
    lvJiaFangTao:"aluSleeveBlock", lvJiaFanTou:"aluReversedHead", lvJiaDiZuoTieBan:"aluBasePlate",
    lvJiaHengDan:"aluCrossBar", shouLaHuLu:"chainHoist", lvJiaXieZhiCheng:"aluDiagonalBrace",
    lvJiaZhuanJiao400:"aluCorner400", faLanPanLuoShuan:"flangeBolts", dengGou:"lightHook",
    baoXianSheng:"safetyCable", peiZhongShaDai:"sandbag",
    longMenJia:"gantry", leiYaJia:"scaffold", leiYaJiaDanKua:"scaffoldSingleBay",
    leiYaJiaSanKuaDaPing:"scaffoldScreenWall",
    wuTai:"stage", wuTaiXiePo:"stageRamp", wuTaiTaBu:"stageSteps",
    heChangTaiJie:"choirRisers", pvcLiTiZi:"pvcLetters",
    ledPing:"ledScreen", ledBeiJia:"ledBackFrame", ledZhuPing:"ledMainScreen", ledFuPing1x4:"ledSideScreen1x4",
    guangShuDeng:"beamLights", guangShuDengDanTai:"beamLight", guangShuDengYiPai:"beamLightRow",
    paDeng:"parLight", paDengDaiLiang:"parLightBar", longMenJiaDengGuang:"gantryLighting",
    uXingDengGuangJia:"uLightingFrame", dengGuangLiZhu3m:"lightingColumn3m",
    paDengDengGuangJia:"parLightStand", jiGuangDeng:"laserLight", pinShanDeng:"strobeLight",
    tiaoGuangTai:"lightingConsole",
    xianZhenLuoDi:"lineArrayGround", xianZhenDiaoGua:"lineArrayFlown",
    quanPinYinXiang:"fullRangeSpeaker", fanTingYinXiang:"stageMonitor",
    yinXiangZuHe:"speakerStack", zhuiGuangDeng:"followSpot", huaTongJia:"micStand",
    tiaoYinTai:"mixingConsole",
    liPingZhanJia:"panelDisplayStand", menXingZhanJia:"doorBannerStand",
    zhuShuiDaoQi5m:"waterFlag5m", aZiBan2x1:"aFrameBoard", qiGongMen12m:"inflatableArch12m",
    kongPiao:"skyBalloon", yingBinPai:"welcomeSign", yiLaBao:"rollUpBanner",
    xZhanJia:"xBannerStand", cuXiaoTai:"promoCounter", qianDaoPaiZhaoQiang:"photoWall",
    yeJingDianShiZhiJia:"tvStand", touYingMu:"projectorScreen",
    changTiaoZhuo:"longTable", yuanZhuo180:"roundTable180", guiBinYi:"banquetChair",
    suLiaoDeng:"plasticStool", danRenShaFa:"armchair", yanJiangTai:"lectern",
    zhangPeng3x3:"tent3x3", pengFang:"marqueeTent", tieMaHuLan:"crowdBarrier",
    yiMiXian:"queueBarrier", peiDianXiang:"powerDistroBox", guoXianBan:"cableRamp",
    hangKongXiang:"flightCase", baZhuoBaYi:"barTableSet", zheYangSan:"parasol",
    shiJiTanWei:"marketStall", renZiDingZhangPeng:"gableTent", weiDang:"hoarding",
    qiaTanZhuoYi:"meetingSet",
    yanWuJi:"fogMachine", ganBingJi:"dryIceMachine", paoPaoJi:"bubbleMachine",
    xueHuaJi:"snowMachine", lengYanHuo:"coldSparkMachine", co2QiZhu:"co2Jet",
    liPao:"confettiCannon", caiYanJi:"colorSmokeMachine",
    qiDongQiu:"launchBall", jianCaiTaoZhuang:"ribbonCuttingSet", tuiGanQiDongTai:"launchLeverConsole",
    jiePaiJia:"unveilingStand", xiangBinTa:"champagneTower", banJiangTai:"awardPodium",
    huaLan:"flowerBasket", dianJiShi:"foundationStone", hongDiTan:"redCarpet",
    luoMaZhu:"romanColumn", qiQiuLian:"balloonGarland",
    hengJiaPenHui:"trussBanner", daPeng:"aluCanopy", kongTaiQuanTao:"controlBooth",
    biaoZhunZhanWei:"standardBooth3x3", qianDaoQu:"checkInArea",
    mianGuangDeng:"faceLight", tuAnDeng:"patternMovingHead", ranSeDeng:"washMovingHead"
  };
  Object.keys(en).forEach(function(k){ if(EB[k]) EB[en[k]]=EB[k]; });
  EB.catalog=EB.qingDan; EB.count=EB.zongShu;
  EB.effectsSwitch=EB.xiaoGuoKaiGuan; EB.ledThemes=EB.ledSeXi; EB.ledBackdrop=EB.ledBeiJing;
  EB.englishNames=en;
})();


function effectivePrice(i){return saleIds.includes(i)?Math.round(products[i][3]*50)/100:products[i][3]}
function illustration(name,color,seed,hero=false){
let dots='';let s=17;function rand(){s=(s*16807)%2147483647;return(s-1)/2147483646}
for(let i=0;i<125;i++){let x=35+rand()*90,y=108+rand()*30;if(((x-80)/46)**2+((y-122)/16)**2<1)dots+=`<ellipse cx="${x}" cy="${y}" rx="${1+rand()*2}" ry="${.8+rand()}" fill="${seed}" opacity=".8" transform="rotate(${rand()*160} ${x} ${y})"/>`}
return `<svg viewBox="0 0 160 166" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g${name.replace(/\W/g,'')}"><stop stop-color="#000" stop-opacity=".16"/><stop offset=".22" stop-color="#fff" stop-opacity=".2"/><stop offset=".8" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs><ellipse cx="80" cy="151" rx="57" ry="8" fill="#60431e" opacity=".18"/><path d="M41 12 Q80 16 119 12 L125 29 L120 39 L130 142 Q80 151 30 142 L40 39 L35 29Z" fill="${color}"/><path d="M41 12 Q80 16 119 12 L125 29 L120 39 L130 142 Q80 151 30 142 L40 39 L35 29Z" fill="url(#g${name.replace(/\W/g,'')})"/><path d="M38 25 Q80 29 122 25 M33 138 Q80 145 127 138" stroke="#674a28" opacity=".45" fill="none"/><rect x="42" y="40" width="76" height="60" rx="3" fill="#fff3d2"/><text x="80" y="56" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="10" fill="#284432">Nanthini Mart</text><path d="M51 62 H109" stroke="#b39860"/><text x="80" y="76" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="9" fill="#47341d">${name.length>17?name.slice(0,17):name}</text><text x="80" y="89" text-anchor="middle" font-family="Arial" font-size="5" letter-spacing="1" fill="#70582e">INDIAN PANTRY</text><ellipse cx="80" cy="122" rx="46" ry="16" fill="#f0d9a2"/><ellipse cx="80" cy="122" rx="43" ry="14" fill="${seed}"/>${dots}</svg>`}

let active='All',cart={};try{cart=JSON.parse(localStorage.getItem('vaanga-cart')||'{}')}catch{}
const cats=['All','Spices','Rice & Grains','Pulses','Flours','Organic','Vegetables','Sale'];
function filter(c){active=c;document.getElementById('search').value='';render()}
function render(){
document.getElementById('filters').innerHTML=cats.map(c=>`<button class="filter ${c===active?'active':''}" onclick="filter('${c}')">${c}</button>`).join('');
let q=document.getElementById('search').value.toLowerCase().trim();
let ids=products.map((p,i)=>i).filter(i=>[products[i][0],products[i][1],products[i][6]||'',saleIds.includes(i)?'sale 50% off':''].join(' ').toLowerCase().includes(q));
function card(i){let p=products[i],sale=saleIds.includes(i);return `<article class="card"><div class="picture" style="background:${p[4]}55"><span class="tag">${p[6]==='organic'?'Organic':p[1]}</span>${sale?'<span class="discount">50% OFF</span>':''}${p[1]==='Vegetables'?`<span class="produce" aria-hidden="true">${p[5]}</span>`:illustration(p[0],p[4],p[5])}</div><div class="details"><h3>${p[0]}</h3><div class="muted">${p[2]}</div><div class="bottom"><span class="price">${sale?`<span class="old">$${p[3].toFixed(2)}</span>`:''}$${effectivePrice(i).toFixed(2)}</span><button class="add" onclick="change(${i},1)">+ Add</button></div></div></article>`}
let groups=[['pantry','Pantry essentials',i=>!products[i][6]&&products[i][1]!=='Vegetables'],['organic','Organic items',i=>products[i][6]==='organic'],['vegetables','Fresh Indian vegetables',i=>products[i][1]==='Vegetables'],['sale','Sale · 50% off spices',i=>saleIds.includes(i)]];
if(active!=='All'&&!q){let matches=ids.filter(i=>active==='Organic'?products[i][6]==='organic':active==='Sale'?saleIds.includes(i):products[i][1]===active&&!products[i][6]);groups=[[active.toLowerCase(),active==='Sale'?'Sale · 50% off spices':active, i=>matches.includes(i)]]}
let html=groups.map(([id,title,test])=>{let list=ids.filter(test);return list.length?`<section class="group" id="${id}"><h2 class="${id==='sale'?'sale-head':''}">${title}</h2><div class="grid">${list.map(card).join('')}</div></section>`:''}).join('');
document.getElementById('grid').innerHTML=html||'<p>No matching groceries found.</p>';
}
let toastTimer;function showAdded(){let toast=document.getElementById('toast');toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2200)}
function change(i,n){cart[i]=Math.max(0,(cart[i]||0)+n);if(!cart[i])delete cart[i];localStorage.setItem('vaanga-cart',JSON.stringify(cart));update();if(n>0)showAdded()}
function update(){let count=0,total=0;let rows=Object.entries(cart).filter(([i,n])=>products[i]&&n>0).map(([i,n])=>{count+=n;total+=effectivePrice(Number(i))*n;return `<div class="line"><div><b>${products[i][0]}</b><div class="muted">$${(effectivePrice(Number(i))*n).toFixed(2)}</div></div><div class="qty"><button onclick="change(${i},-1)">−</button>${n}<button onclick="change(${i},1)">+</button></div></div>`}).join('');document.getElementById('count').textContent=count;document.getElementById('items').innerHTML=rows||'<p>Your cart is empty.</p>';document.getElementById('total').innerHTML=`<h3>Subtotal $ ${total.toFixed(2)}</h3>`}
function openCart(){document.getElementById('overlay').classList.add('open')}function closeCart(){document.getElementById('overlay').classList.remove('open')}document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart()});document.getElementById('search').placeholder='Search all groceries…';document.getElementById('search').addEventListener('input',()=>{if(document.getElementById('search').value.trim())active='All';render()});render();update();

async function submitOrder(){
 const status=document.getElementById('order-status');
 if(!Object.keys(cart).length){status.textContent='Add groceries first.';return}
 try{
 const response=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:Object.entries(cart).map(([id,quantity])=>({id:Number(id),quantity}))})});
 if(!response.ok)throw new Error();
 const order=await response.json();cart={};localStorage.setItem('vaanga-cart','{}');update();status.textContent='Demo order saved. Reference '+order.id;
 }catch{status.textContent='Could not save. Start the local server using the README instructions.'}
}

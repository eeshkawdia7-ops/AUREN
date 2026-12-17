const catalog=[
  {
    "name": "Tokyo Drift",
    "image": "tokyo.jpg",
    "front": "tokyo-front.jpg"
  },
  {
    "name": "Dragon",
    "image": "dragon.jpg",
    "front": "dragon-front.jpg"
  },
  {
    "name": "Summit",
    "image": "summit.jpg",
    "front": "mountain-front.jpg"
  },
  {
    "name": "Moon",
    "image": "moon.png",
    "front": "moon-front.png"
  },
  {
    "name": "Bonsai",
    "image": "bonsai.jpg",
    "front": "tree-front.jpg"
  },
  {
    "name": "Vision",
    "image": "vision.jpg",
    "front": "red-star.jpg"
  },
  {
    "name": "Tide",
    "image": "tide.jpg",
    "front": "navy-front.jpg"
  },
  {
    "name": "Speed",
    "image": "speed.jpg"
  },
  {
    "name": "Blue Print",
    "image": "blue-print.jpg",
    "front": "white-front.jpg"
  }
];
const price=899, email='aurenclothing07@gmail.com', sizes=['S','M','L','XL','XXL'];
const $=selector=>document.querySelector(selector);
const money=n=>'₹'+n.toLocaleString('en-IN');
const dialog=$('dialog'),panel=$('#panel');
let cart={};
try{
 for(const [key,value] of Object.entries(JSON.parse(localStorage.getItem('auren-drop01')||'{}'))){
  let [id,size]=key.split(':');
  if(catalog.some((_,i)=>String(i)===id)&&sizes.includes(size)&&key===id+':'+size&&Number.isInteger(value)&&value>0&&value<=99)cart[key]=value;
 }
}catch{}
function save(){
 try{localStorage.setItem('auren-drop01',JSON.stringify(cart))}catch{}
 $('#bag').textContent='Bag ('+Object.values(cart).reduce((a,b)=>a+b,0)+')';
}
function photo(p){
 return '<img class="photo" loading="lazy" src="'+p.image+'" alt="'+p.name+' oversized tee">';
}
function show(html){
 panel.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('.close').onclick=()=>dialog.close();
catalog.forEach((p,i)=>{
 const card=document.createElement('button');
 card.className='product';
 card.innerHTML=photo(p)+'<span class="row">'+p.name+'<span>'+money(price)+'</span></span><small>CHOOSE SIZE +</small>';
 card.onclick=()=>product(i);
 $('#products').append(card);
 if(!p.front)return;
 const zoom=document.createElement('button');
 zoom.className='gallery';
 zoom.setAttribute('aria-label','View '+p.name);
 zoom.innerHTML=photo({...p,image:p.front});
 zoom.onclick=()=>product(i);
 $('#photos').append(zoom);
});
function product(i){
 const p=catalog[i];
 let size;
 show(photo(p)+(p.front?'<button id="flip">View front ↻</button>':'')+'<h2>'+p.name+'</h2><p>Oversized · 240 GSM · '+money(price)+'</p>Choose size<div class="sizes">'+sizes.map(s=>'<button aria-pressed="false">'+s+'</button>').join('')+'</div><button class="cta" id="add">Add to bag</button><p role="status"></p>');
 if(p.front)$('#flip').onclick=()=>{
  const img=panel.querySelector('img');
  const back=img.getAttribute('src')===p.image;
  img.src=back?p.front:p.image;
  $('#flip').textContent=back?'View back ↻':'View front ↻';
 };
 const buttons=panel.querySelectorAll('.sizes button');
 buttons.forEach(b=>b.onclick=()=>{
  size=b.textContent;
  buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
  $('[role=status]').textContent='';
 });
 $('#add').onclick=()=>{
  if(!size){$('[role=status]').textContent='Select a size first.';return}
  const key=i+':'+size;
  cart[key]=Math.min(99,(cart[key]||0)+1);
  save();bag();
 };
}
function bag(){
 const entries=Object.entries(cart);
 if(!entries.length){
  show('<h2>Your bag</h2><p>Your bag is empty.</p><a class="cta" href="#shop">Explore the collection</a>');
  panel.querySelector('a').onclick=()=>dialog.close();return;
 }
 let total=0,lines=[];
 const items=entries.map(([key,n],i)=>{
  const [id,s]=key.split(':'),name=catalog[id].name;
  total+=price*n;
  lines.push(name+' / '+s+' × '+n+' — '+money(price*n));
  return '<div class="item"><div class="row">'+name+' · '+s+'<b>'+money(price*n)+'</b></div><div class="quantity"><button aria-label="Decrease" data-i="'+i+'" data-step="-1">−</button>'+n+'<button aria-label="Increase" data-i="'+i+'" data-step="1">+</button><button class="remove" data-i="'+i+'" data-step="0">Remove</button></div></div>';
 }).join('');
 show('<h2>Your bag</h2>'+items+'<div class="row">Subtotal <b>'+money(total)+'</b></div><p>Shipping and availability confirmed by email. No payment is taken here.</p><button class="cta" id="review">Review order →</button><button id="continue">Continue shopping</button>');
 panel.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
  const key=entries[b.dataset.i][0],step=Number(b.dataset.step);
  if(!step||cart[key]+step<1)delete cart[key];else cart[key]=Math.min(99,cart[key]+step);
  save();bag();
 });
 $('#continue').onclick=()=>dialog.close();
 $('#review').onclick=()=>{
  const body=['Hello AUREN,','Please confirm availability and shipping for:',...lines,'Subtotal: '+money(total),'Delivery PIN code: '].join('\n');
  show('<h2>Review order</h2><p>Add your delivery PIN code in your email app and send the draft to '+email+'. You can also copy the request below.</p><textarea aria-label="Order request" readonly></textarea><a class="cta">Open email draft ↗</a><button id="edit">Edit bag</button>');
  $('textarea').value=body;
  panel.querySelector('a').href='mailto:'+email+'?subject=AUREN%20order%20request&body='+encodeURIComponent(body);
  $('#edit').onclick=bag;
 };
}
$('#bag').onclick=bag;
save();

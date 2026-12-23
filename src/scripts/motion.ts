import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const motion = gsap.matchMedia();
motion.add('(prefers-reduced-motion: no-preference)', () => {
  if(document.querySelector('.hero-copy'))gsap.from('.hero-copy > *', { y: 22, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', clearProps:'transform,opacity' });
  if(document.querySelector('.hero-composition'))gsap.from('.hero-composition', { y: 24, opacity:0, duration:1.3, delay:.15, ease:'power3.out', clearProps:'opacity,transform' });
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach(element => {
    gsap.from(element, { y: 26, opacity:0, duration:.85, ease:'power2.out', clearProps:'transform,opacity', scrollTrigger:{trigger:element,start:'top 96%',once:true} });
  });
});

type Gallery = {id:string;name:string;images:string[];label:string};
const galleryData:Gallery[]=JSON.parse(document.querySelector('#gallery-data')?.textContent || '[]');
const dialog=document.querySelector<HTMLDialogElement>('.gallery-dialog')!;
const image=dialog.querySelector<HTMLImageElement>('.gallery-image')!;
const title=dialog.querySelector<HTMLElement>('#gallery-title')!;
const counter=dialog.querySelector<HTMLElement>('.gallery-count')!;
const previous=dialog.querySelector<HTMLButtonElement>('.gallery-prev')!;
const next=dialog.querySelector<HTMLButtonElement>('.gallery-next')!;
let active:Gallery|undefined;
let current=0;
let opener:HTMLElement|null=null;
function render(){
  if(!active)return;
  const focused=document.activeElement;
  image.src=active.images[current];
  image.alt=`${active.name} — ${active.label.toLowerCase()} ${current+1}`;
  title.textContent=active.name;
  counter.textContent=`${active.label} ${current+1} / ${active.images.length}`;
  previous.disabled=current===0;
  next.disabled=current===active.images.length-1;
  if(focused===next&&next.disabled&&!previous.disabled)previous.focus();
  if(focused===previous&&previous.disabled&&!next.disabled)next.focus();
}
document.querySelectorAll<HTMLElement>('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{
  active=galleryData.find(item=>item.id===button.dataset.gallery);
  if(!active)return;
  opener=button;current=Math.min(Number(button.dataset.galleryIndex)||0,active.images.length-1);render();dialog.showModal();
}));
previous.addEventListener('click',()=>{if(current>0){current--;render();}});
next.addEventListener('click',()=>{if(active&&current<active.images.length-1){current++;render();}});
dialog.querySelector('.gallery-close')?.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();const p=e as MouseEvent;if(p.clientX<r.left||p.clientX>r.right||p.clientY<r.top||p.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&!next.disabled){current++;render();}if(e.key==='ArrowLeft'&&!previous.disabled){current--;render();}});

// Decorative motion pauses outside the viewport and while the tab is hidden.
const animated=document.querySelectorAll<HTMLElement>('.hero-composition,.radio-wave');
const visible=new Set<Element>();
const update=()=>animated.forEach(element=>{
  const state=!document.hidden&&visible.has(element)?'running':'paused';
  element.querySelectorAll<HTMLElement>('*').forEach(child=>child.style.animationPlayState=state);
});
const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>entry.isIntersecting?visible.add(entry.target):visible.delete(entry.target));update();});
animated.forEach(element=>observer.observe(element));
document.addEventListener('visibilitychange',update);

const sections=['applications','studio','contact'].map(id=>document.getElementById(id)).filter(Boolean) as HTMLElement[];
if(sections.length){
  const updateNavigation=()=>{const offset=(document.querySelector('.header')?.getBoundingClientRect().height||88)+30;let current=sections[0].id;for(const section of sections)if(section.getBoundingClientRect().top<=offset)current=section.id;if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current=sections[sections.length-1].id;document.querySelectorAll<HTMLAnchorElement>('.navigation [data-section]').forEach(link=>{if(link.dataset.section===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});};
  let scheduled=false;addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{updateNavigation();scheduled=false;});},{passive:true});updateNavigation();
}

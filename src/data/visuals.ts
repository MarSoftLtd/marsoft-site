export const editorial = (id:string) => `/editorial/${id}.webp`;
export const galleryImages = (id:string) => id==='memoriai'
  ? [editorial(id)]
  : [editorial(id), `/products/${id}/${id==='vitaguard'?'icon':'play-icon'}.webp`];

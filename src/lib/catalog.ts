import type { Availability } from "./types";

export type Product = {
  slug: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  loves: number;
  image: string;
  description: string;
  badge?: string;
  details: string[];
  availability?: Availability;
  requestable?: boolean;
  hasVariations?: boolean;
  variations?: ProductVariation[];
};

export type ProductVariation = {
  id: string;
  name: string;
  price?: number;
  oldPrice?: number;
  availability?: Availability;
};

export const categories = [
  { name: "Jewelry", slug: "jewelry", image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=700&q=88" },
  { name: "Rings", slug: "rings", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=700&q=88" },
  { name: "Earrings", slug: "earrings", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=88" },
  { name: "Bracelets", slug: "bracelets", image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=700&q=88" },
  { name: "Watches", slug: "watches", image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=700&q=88" },
  { name: "Bangles", slug: "bangles", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=88" },
  { name: "Bags", slug: "bags", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=88" },
  { name: "Beauty", slug: "beauty", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=88" },
  { name: "Accessories", slug: "accessories", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=700&q=88" },
] as const;

export const products: Product[] = [
  { slug:"heart-locket-necklace", name:"Heart Locket Necklace", category:"jewelry", price:1250, loves:24, image:"https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=88", description:"A delicate everyday necklace designed to add a soft finishing touch to your look.", details:["Gold-tone finish","Lightweight everyday piece","Gift-ready presentation"], availability:"AVAILABLE" },
  { slug:"crystal-stud-earrings", name:"Crystal Stud Earrings", category:"earrings", price:750, loves:15, image:"https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=1000&q=88", description:"Elegant crystal studs with a clean silhouette for everyday wear and occasions.", details:["Crystal detailing","Lightweight design","Easy everyday styling"], availability:"AVAILABLE", hasVariations:true, variations:[
    { id:"cse-silver", name:"Silver-tone", price:750, availability:"AVAILABLE" },
    { id:"cse-gold", name:"Gold-tone", price:850, availability:"AVAILABLE" },
    { id:"cse-rose", name:"Rose-gold-tone", price:850, availability:"REQUESTABLE" },
  ] },
  { slug:"dainty-rose-ring", name:"Dainty Rose Ring", category:"rings", price:855, oldPrice:950, loves:33, badge:"-10%", image:"https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=88", description:"A refined statement ring with a delicate floral-inspired look.", details:["Gold-tone finish","Adjustable-style fit","Occasion-ready"], availability:"AVAILABLE" },
  { slug:"pearl-bracelet", name:"Pearl Bracelet", category:"bracelets", price:1100, loves:18, image:"https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1000&q=88", description:"A soft pearl-inspired bracelet that pairs naturally with minimal looks.", details:["Pearl-inspired beads","Layer-friendly","Gift-ready presentation"], availability:"AVAILABLE" },
  { slug:"elegant-hand-bag", name:"Elegant Hand Bag", category:"bags", price:1850, loves:21, image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=88", description:"A structured everyday handbag with a polished, versatile silhouette.", details:["Structured shape","Everyday carry","Neutral styling"], availability:"AVAILABLE" },
  { slug:"pearl-flower-earrings", name:"Pearl Flower Earrings", category:"earrings", price:1850, loves:96, image:"https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=1000&q=88", description:"Pearl flower earrings designed for an elegant occasion-ready finish.", details:["Floral silhouette","Pearl detailing","Occasion-ready"], availability:"AVAILABLE" },
  { slug:"eternal-solitaire-ring", name:"Eternal Solitaire Ring", category:"rings", price:3250, loves:78, image:"https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=88", description:"A classic solitaire-inspired ring with a timeless, minimal profile.", details:["Classic silhouette","Gold-tone finish","Statement piece"], availability:"AVAILABLE" },
  { slug:"elegance-mesh-watch", name:"Elegance Mesh Watch", category:"watches", price:4650, loves:64, image:"https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=88", description:"A refined mesh watch that works equally well for everyday and dressed-up looks.", details:["Mesh-style strap","Minimal dial","Everyday wear"], availability:"AVAILABLE" },
  { slug:"satin-hand-fan", name:"Satin Hand Fan", category:"accessories", price:650, loves:42, image:"https://images.unsplash.com/photo-1602810318383-de9e22a9c67d?auto=format&fit=crop&w=1000&q=88", description:"A soft satin hand fan — a graceful finishing piece.", details:["Folding fan","Satin finish","Occasion-appropriate"], availability:"REQUESTABLE", requestable:true },
];

export function formatBDT(value:number) {
  return new Intl.NumberFormat("en-BD").format(value);
}

export function getProduct(slug:string) {
  return products.find((product) => product.slug === slug);
}

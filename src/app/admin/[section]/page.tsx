import Link from "next/link";
import { notFound } from "next/navigation";
import Icon, { type IconName } from "@/components/shared/Icon";
import styles from "../admin-page.module.css";

export const dynamic = "force-dynamic";

const modules: Record<string,{title:string;eyebrow:string;description:string;icon:IconName;items:string[]}> = {
 products:{title:"Products",eyebrow:"Catalog",description:"Manage products, variations, images, pricing and storefront availability.",icon:"package",items:["Product catalog","Variations & pricing","Product images","Availability states"]},
 categories:{title:"Categories",eyebrow:"Catalog",description:"Organize the storefront catalog into clear customer-facing categories.",icon:"globe",items:["Category list","Visibility","Ordering","Product assignment"]},
 orders:{title:"Orders",eyebrow:"Commerce",description:"Review orders, customer details, totals, payment obligations and fulfilment state.",icon:"bag",items:["Order queue","Order details","Status updates","Address snapshots"]},
 customers:{title:"Customers",eyebrow:"Customer care",description:"View customer accounts and the information needed to support purchases.",icon:"user",items:["Customer directory","Purchase context","Saved addresses","Account activity"]},
 conversations:{title:"Conversations",eyebrow:"Customer care",description:"Work through private customer conversations connected to purchase context.",icon:"chat",items:["Conversation inbox","Purchase context","Unread messages","Conversation status"]},
 payments:{title:"Payments",eyebrow:"Finance",description:"Review payment obligations and manually verify bKash proof when the payment flow is connected.",icon:"check",items:["Payment queue","bKash verification","Payment proof","Verification history"]},
 shipments:{title:"Shipments",eyebrow:"Fulfilment",description:"Track manual CarryBee shipment details and delivery progress.",icon:"truck",items:["Shipment queue","Consignment details","Delivery charge","Delivery status"]},
 bargains:{title:"Bargains",eyebrow:"Commerce",description:"Review customer offers and manage the human negotiation flow.",icon:"arrow",items:["Pending offers","Counter offers","Accepted offers","Expired offers"]},
 notifications:{title:"Notifications",eyebrow:"Operations",description:"See operational notifications that require attention.",icon:"info",items:["Unread queue","Payment alerts","Order alerts","Customer requests"]},
 analytics:{title:"Analytics",eyebrow:"Insights",description:"Review business metrics once authoritative analytics data is connected.",icon:"eye",items:["Sales trends","Order volume","Product demand","Operational metrics"]}
};

export default async function AdminModulePage({params}:{params:Promise<{section:string}>}){
 const {section}=await params; const module=modules[section]; if(!module) notFound();
 return <section className={styles.page} aria-labelledby="admin-module-title">
  <header className={styles.head}><div><p className={styles.eyebrow}>{module.eyebrow}</p><h2 id="admin-module-title">{module.title}</h2><p className={styles.lede}>{module.description}</p></div><div className={styles.moduleIcon} aria-hidden="true"><Icon name={module.icon} size={24}/></div></header>
  <div className={styles.notice}><span className={styles.noticeDot}/><div><strong>Module interface ready</strong><p>The interface is ready without fabricated records. Live actions will appear when this module's data layer is connected.</p></div></div>
  <section className={styles.panel}><div className={styles.sectionHead}><div><p className={styles.eyebrow}>Planned workspace</p><h3>What this area will manage</h3></div></div><div className={styles.features}>{module.items.map((item,i)=><div key={item} className={styles.feature}><span>{String(i+1).padStart(2,"0")}</span><strong>{item}</strong><em>Live data later</em></div>)}</div></section>
  <Link href="/admin" className={styles.back}>← Back to overview</Link>
 </section>
}

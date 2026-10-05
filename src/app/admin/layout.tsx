import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import Icon, { type IconName } from "@/components/shared/Icon";
import styles from "./AdminShell.module.css";

export const dynamic = "force-dynamic";

const sections: Array<{label:string;href:string;icon:IconName}> = [
 {label:"Overview",href:"/admin",icon:"globe"},{label:"Products",href:"/admin/products",icon:"package"},
 {label:"Categories",href:"/admin/categories",icon:"globe"},{label:"Orders",href:"/admin/orders",icon:"bag"},
 {label:"Customers",href:"/admin/customers",icon:"user"},{label:"Conversations",href:"/admin/conversations",icon:"chat"},
 {label:"Payments",href:"/admin/payments",icon:"check"},{label:"Shipments",href:"/admin/shipments",icon:"truck"},
 {label:"Bargains",href:"/admin/bargains",icon:"arrow"},{label:"Notifications",href:"/admin/notifications",icon:"info"},
 {label:"Analytics",href:"/admin/analytics",icon:"eye"}];

export default async function AdminLayout({children}:{children:React.ReactNode}){
 const access=await requireAdmin(); if(!access.ok) redirect("/");
 return <div className={styles.shell}>
  <aside className={styles.sidebar} aria-label="Admin navigation">
   <div className={styles.brand}><p className={styles.eyebrow}>Rushayat</p><div className={styles.brandRow}><span className={styles.mark}>R</span><div><strong>Admin</strong><span>Operations workspace</span></div></div></div>
   <nav className={styles.nav}><p className={styles.navLabel}>Workspace</p>{sections.map(item=><Link key={item.href} href={item.href} className={styles.link}><Icon name={item.icon} size={17}/><span>{item.label}</span></Link>)}<p className={styles.navLabel+" "+styles.navLabelSecondary}>Configuration</p><Link href="/admin/settings" className={styles.link}><Icon name="globe" size={17}/><span>Settings</span></Link><Link href="/" className={styles.link+" "+styles.storefront}><Icon name="arrow" size={17}/><span>View storefront</span></Link></nav>
   <div className={styles.footer}><span className={styles.dot}/><span>Admin access active</span></div>
  </aside>
  <div className={styles.main}><header className={styles.topbar}><div><p className={styles.topEyebrow}>Rushayat commerce</p><h1>Operations</h1></div><Link href="/auth/logout?next=/" className={styles.logout}>Sign out</Link></header><main className={styles.content}>{children}</main></div>
 </div>
}
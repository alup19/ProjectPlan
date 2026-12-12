import type {ButtonHTMLAttributes, ReactNode} from 'react';

type ButtonProps=ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'|'quiet'|'danger'};
export function Button({variant='secondary',className='',...props}:ButtonProps){
  const variantClass=variant==='primary'?'primary':variant==='quiet'?'quiet':variant==='danger'?'danger':'';
  return <button className={[variantClass,className].filter(Boolean).join(' ')} {...props}/>;
}

export function PageHeader({description,action}:{description:string;action?:ReactNode}){
  return <div className="page-heading"><p>{description}</p>{action}</div>;
}

export function StatusBadge({tone,children}:{tone:'success'|'warning';children:ReactNode}){
  return <span className={'badge badge-'+tone}>{children}</span>;
}

export function EmptyState({children,action}:{children:ReactNode;action?:ReactNode}){
  return <div className="empty"><p>{children}</p>{action}</div>;
}

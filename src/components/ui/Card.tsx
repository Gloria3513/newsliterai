interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
}

export function Card({ children, className = "", hover = false, glass = false }: CardProps) {
  return (
    <div
      className={`
        rounded-2xl border border-slate-200/60 bg-white
        ${hover ? "hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300" : "shadow-sm"}
        ${glass ? "glass" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`px-6 pt-6 pb-2 ${className}`}>{children}</div>;
}

export function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`px-6 py-4 ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`px-6 pb-6 pt-2 border-t border-slate-100 ${className}`}>{children}</div>;
}

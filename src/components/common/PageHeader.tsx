interface PageHeaderProps {
  title: string
  description?: string
}

/** 페이지 제목 영역. 브라우저 탭 제목도 함께 설정한다. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="page-container pt-12 pb-8 sm:pt-16 sm:pb-10">
      <title>{`${title} | HymnLink`}</title>
      <h1 className="font-serif text-3xl leading-snug font-semibold tracking-tight sm:text-4xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

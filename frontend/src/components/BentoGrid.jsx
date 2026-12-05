export function BentoGrid({as: Tag = 'div', className = '', ...props}) {
  return <Tag className={'bento-grid ' + className} {...props}/>;
}
export function BentoCard({as: Tag = 'article', className = '', ...props}) {
  return <Tag className={'bento-card ' + className} {...props}/>;
}

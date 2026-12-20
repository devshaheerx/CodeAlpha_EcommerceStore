// Shared layouts for the cart and checkout pages
export const twoColumns = 'grid items-start gap-8 min-[860px]:grid-cols-[minmax(0,1fr)_340px]';
export const summaryBox = 'panel min-[860px]:sticky min-[860px]:top-22';

export function PageTitle({ children }) {
  return <div className="pt-8 pb-5"><h1>{children}</h1></div>;
}

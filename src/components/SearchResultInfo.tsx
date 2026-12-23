import { Link } from "react-router-dom";

type Props = {
    total:number;
    areaName:string;
}

const SearchResultInfo = ({total, areaName}: Props) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xl font-bold">
        <span>
            {total} {total === 1 ? "shop" : "shops"} in {areaName}
        </span>
        <Link
          to="/search/areaName"
          className="inline-flex h-11 items-center rounded-full bg-ago-sand px-4 text-sm font-bold text-ago-green-deep no-underline transition-transform hover:text-ago-green-deep active:scale-[0.96]"
        >
          Change location
        </Link>
    </div>
    
  )
}



export default SearchResultInfo
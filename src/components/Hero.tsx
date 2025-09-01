// import hero from "../../src/assets/hero.png"

import MorphingCard from "./MorphingCard"
// import { SparklingGrid } from "./SparkingGrid"

function Hero() {
  return (
    <div className="flex flex-col gap-16 items-center px-6 md:px-12 lg:px-24 pt-12">

    <MorphingCard
  width="255px"
  height="255px"
  contents={[
    {
      shape: "rectangle",
      title: "Shop With Us",
      description: "Buy Anything from any vendor around you.",
    },
    {
      shape: "circle",
      title: "Delivery Fee",
      description: "Only at a rate of 5gh cedis p3.",
    },
    {
      shape: "hexagon",
      title: "Need to pick up Something?",
      description: "We will do that for you only at a rate of 15gh cedis p3.",
    },
  ]}
  colorScheme={{ from: '#f97316', to: 'orange' }}
  autoPlay={true}
  interval={6000}
/>
</div>
  //   <div className="relative h-80 w-full">
  //   <SparklingGrid />
  //   <div className="absolute inset-5 flex items-top justify-center text-5xl md:text-2xl font-semibold">
  //     AGODELIVER
  //   </div>
  // </div>
  )
}

export default Hero
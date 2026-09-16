// Loaded on demand by <LazyMotion> in main.tsx so the framer-motion feature
// bundle (layout projection, gestures, drag) stays out of the initial chunk.
// domMax rather than domAnimation because several components use the `layout`
// prop, which domAnimation does not implement.
export { domMax as default } from "framer-motion";

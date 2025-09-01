    import { cn } from "@/lib/utils";
    import React from "react";
    import { motion } from "framer-motion";

    export const BackgroundGradient = ({
    children,
    className,
    containerClassName,
    animate = true,
    }: {
    children?: React.ReactNode;
    className?: string;
    containerClassName?: string;
    animate?: boolean;
    }) => {
    const variants = {
        initial: {
        backgroundPosition: "0% 50%",
        },
        animate: {
        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        },
    };

    return (
        <div
        className={cn(
            "relative p-[4px] group overflow-hidden max-w-full", // Ensuring it's confined within its container
            containerClassName
        )}
        style={{ maxWidth: "100%" }} // Ensuring it doesn't exceed the container
        >
        <motion.div
            variants={animate ? variants : undefined}
            initial={animate ? "initial" : undefined}
            animate={animate ? "animate" : undefined}
            transition={
            animate
                ? {
                    duration: 5,
                    repeat: Infinity,
                    repeatType: "reverse",
                }
                : undefined
            }
            style={{
            backgroundSize: animate ? "200% 200%" : undefined, // Adjust background size
            }}
            className={cn(
            "absolute inset-0 rounded-3xl z-[1] opacity-60 group-hover:opacity-100 blur-xl transition duration-500 will-change-transform",
            // Updated radial gradients with the required colors
            "bg-[radial-gradient(circle_farthest-side_at_0_100%,#FF5722,transparent),radial-gradient(circle_farthest-side_at_100%_0,#FFAB40,transparent),radial-gradient(circle_farthest-side_at_100%_100%,white,transparent)]"
            )}
        />
        <motion.div
            variants={animate ? variants : undefined}
            initial={animate ? "initial" : undefined}
            animate={animate ? "animate" : undefined}
            transition={
            animate
                ? {
                    duration: 5,
                    repeat: Infinity,
                    repeatType: "reverse",
                }
                : undefined
            }
            style={{
            backgroundSize: animate ? "200% 200%" : undefined, // Adjust background size
            }}
            className={cn(
            "absolute inset-0 rounded-3xl z-[1] will-change-transform",
            // Updated radial gradients with the required colors
            "bg-[radial-gradient(circle_farthest-side_at_0_100%,#FF5722,transparent),radial-gradient(circle_farthest-side_at_100%_0,#FFAB40,transparent),radial-gradient(circle_farthest-side_at_100%_100%,white,transparent)]"
            )}
        />

        <div className={cn("relative z-10", className)}>{children}</div>
        </div>
    );
    };

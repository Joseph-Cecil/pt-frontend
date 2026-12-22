import { useState } from "react";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Download,
  Check,
  X,
  Info,
  ChevronRight,
  Smartphone,
  Zap,
  Bell,
  Wifi,
} from "lucide-react";
import { usePWA } from "@/contexts/PWAContext";
import appDownloadImage from "@/assets/appDownload.png";
import { cn } from "@/lib/utils";

const AppDownloadSection = () => {
  const [showInstructions, setShowInstructions] = useState(false);
  const reduceMotion = useReducedMotion();

  const {
    isInstallable,
    isInstalled,
    isStandalone,
    platform,
    engagementScore,
    install,
    getInstallInstructions,
  } = usePWA();

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (!success) {
        setShowInstructions(true);
      }
    } else {
      setShowInstructions(true);
    }
  };

  const platformInfo = getInstallInstructions();

  return (
    <section className="overflow-hidden bg-gradient-to-b from-white to-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <m.div
          className="order-2 text-center lg:order-1 lg:text-left"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        >
          <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-ago-green-tint px-4 py-2 text-sm font-semibold text-ago-green-deep shadow-sm">
            {isInstalled
              ? isStandalone
                ? "App Installed & Running"
                : "App Installed"
              : "Install Available"}
          </p>

          <h2 className="text-balance text-3xl font-semibold text-ago-ink md:text-4xl lg:text-5xl">
            {isInstalled ? "You're All Set" : "Install Our App Today"}
          </h2>

          <p className="mx-auto mt-4 max-w-md text-pretty text-lg text-ago-muted lg:mx-0">
            {isInstalled
              ? "Thanks for installing. You now have the full AGO Deliver experience from your home screen."
              : "Get the full AGO Deliver experience with our Progressive Web App. Works on all devices, no app store needed."}
          </p>

          {!isInstalled && (
            <div
              className="mx-auto mb-8 mt-8 grid max-w-md grid-cols-2 gap-3 lg:mx-0"
            >
              {[
                { icon: Wifi, label: "Offline mode" },
                { icon: Bell, label: "Push alerts" },
                { icon: Smartphone, label: "Home icon" },
                { icon: Zap, label: "Super fast" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-xl bg-white p-3 shadow-[0_8px_20px_-16px_rgba(182, 130, 53,0.4)]"
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white">
                    <item.icon className="size-4 text-ago-green-deep" aria-hidden />
                  </div>
                  <span className="text-sm font-medium text-ago-ink">{item.label}</span>
                </div>
              ))}
            </div>
          )}

          <AnimatePresence initial={false}>
            {showInstructions && !isInstalled && (
              <m.div
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                className="mb-8"
              >
                <div className="rounded-2xl border border-ago-line bg-white p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <h4 className="font-semibold text-ago-ink">
                      How to install on {platformInfo.platform}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowInstructions(false)}
                      className="flex size-11 items-center justify-center rounded-full text-ago-muted transition-colors duration-150 hover:text-ago-ink"
                      aria-label="Close instructions"
                    >
                      <X className="size-5" aria-hidden />
                    </button>
                  </div>

                  <ol className="space-y-3">
                    {platformInfo.steps.map((step, index) => (
                      <li key={step} className="flex gap-3">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ago-green-deep text-sm font-semibold tabular-nums text-white">
                          {index + 1}
                        </span>
                        <span className="pt-0.5 text-pretty text-ago-ink">{step}</span>
                      </li>
                    ))}
                  </ol>

                  {isInstallable && (
                    <Button
                      size="sm"
                      className="mt-4 w-full bg-ago-green-deep text-white hover:bg-ago-green-deep"
                      onClick={install}
                    >
                      <Download className="mr-2 size-4" aria-hidden />
                      Or try one-click install
                    </Button>
                  )}
                </div>
              </m.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            {!isInstalled ? (
              <>
                <Button
                  size="lg"
                  className="w-full bg-ago-green-deep text-white hover:bg-ago-green-deep sm:w-auto"
                  onClick={handleInstallClick}
                >
                  <Download className="mr-2 size-5" aria-hidden />
                  <span className="font-semibold">
                    {isInstallable ? "Install App Now" : `Install on ${platformInfo.platform}`}
                  </span>
                  <ChevronRight className="ml-2 size-5" aria-hidden />
                </Button>

                {!showInstructions && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-2 border-ago-green text-ago-green-deep hover:bg-white sm:w-auto"
                    onClick={() => setShowInstructions(true)}
                  >
                    <Info className="mr-2 size-4" aria-hidden />
                    <span className="font-medium">How to Install</span>
                  </Button>
                )}
              </>
            ) : (
              <div className="flex w-full items-center gap-4 rounded-2xl border border-ago-green-tint bg-ago-green-tint px-6 py-4 sm:w-auto">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ago-green-tint">
                  <Check className="size-6 text-ago-green" aria-hidden />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-ago-green-deep">Successfully Installed</p>
                  <p className="text-sm text-ago-green">Find it on your home screen</p>
                </div>
              </div>
            )}
          </div>

          {import.meta.env.DEV && !isInstalled && (
            <div className={cn("mt-4 rounded-lg bg-ago-sand p-3 font-mono text-xs text-ago-muted")}>
              <div>Platform: {platform}</div>
              <div>Installable: {isInstallable ? "Yes" : "No"}</div>
              <div>Engagement: {engagementScore}%</div>
            </div>
          )}
        </m.div>

        <m.div
          className="relative order-1 flex justify-center lg:order-2"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3, delay: 0.1, ease: [0.2, 0, 0, 1] }}
        >
          <div className="relative">
            <img
              src={appDownloadImage}
              alt="AGO Deliver app on a smartphone"
              className="relative z-10 w-full max-w-[280px] rounded-2xl shadow-2xl outline outline-1 outline-black/10 md:max-w-sm"
            />
            <div className="absolute -right-6 -top-6 z-20 rounded-2xl bg-ago-sand p-4 shadow-xl">
              <Download className="size-8 text-ago-green-deep" aria-hidden />
            </div>
            <div className="absolute -bottom-6 -left-6 z-20 rounded-2xl bg-ago-green-tint p-4 shadow-xl">
              <Check className="size-8 text-ago-green" aria-hidden />
            </div>
            <div
              className="absolute inset-0 -z-10 scale-150 rounded-full bg-ago-green/20 blur-3xl"
              aria-hidden
            />
          </div>
        </m.div>
      </div>
    </section>
  );
};

export default AppDownloadSection;

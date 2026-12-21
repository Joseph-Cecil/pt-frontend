import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { m } from "framer-motion";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    private handleReset = () => {
        this.setState({ hasError: false, error: null });
        window.location.reload();
    };

    private handleGoHome = () => {
        window.location.href = "/";
    };

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen-safe flex items-center justify-center bg-paper p-4">
                    <m.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-md rounded-[4px] border border-divider bg-transparent p-8 text-center"
                    >
                        <div className="w-20 h-20 bg-ago-red-tint dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle className="w-10 h-10 text-ago-red dark:text-red-400" />
                        </div>

                        <h1 className="text-2xl font-bold text-ago-ink dark:text-white mb-3">
                            We hit a snag
                        </h1>

                        <p className="text-ago-muted dark:text-gray-300 mb-8">
                            Something went wrong while loading this page. We've been notified and are looking into it.
                        </p>

                        <div className="space-y-3">
                            <Button
                                onClick={this.handleReset}
                                className="h-12 w-full text-base font-medium"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Reload Page
                            </Button>

                            <Button
                                variant="outline"
                                onClick={this.handleGoHome}
                                className="w-full h-12 text-base"
                            >
                                <Home className="w-4 h-4 mr-2" />
                                Go to Homepage
                            </Button>
                        </div>

                        {process.env.NODE_ENV === 'development' && this.state.error && (
                            <div className="mt-8 p-4 bg-ago-sand dark:bg-gray-800 rounded-lg text-left overflow-auto max-h-48">
                                <p className="text-xs font-mono text-ago-red break-all">
                                    {this.state.error.toString()}
                                </p>
                            </div>
                        )}
                    </m.div>
                </div>
            );
        }

        return this.props.children;
    }
}

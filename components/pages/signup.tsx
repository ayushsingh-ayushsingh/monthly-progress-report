"use client";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { GithubIcon, ArrowLeft, Loader } from "lucide-react";
import { signInWithGithub, signInWithGoogle } from "@/lib/auth-client";
import Link from "next/link";
import { useState } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import Image from "next/image";

export default function LoginPage() {
    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm md:max-w-4xl">
                <SignUpForm />
            </div>
        </div>
    );
}

const formSchema = z.object({
    email: z.string().email(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(64, "Password must not exceed 64 characters"),
});

export function SignUpForm({ className, ...props }: React.ComponentProps<"div">) {
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const [isLoading, setIsLoading] = useState(false);

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            {isLoading && (
                <div className="h-screen w-screen flex items-center justify-center bg-background fixed left-0 top-0 z-10">
                    <Loader className="animate-spin" />
                </div>
            )}
            <ModeToggle />
            <Card className="overflow-hidden p-0">
                <CardContent className="grid p-0 md:grid-cols-2">
                    <Form {...form}>
                        <form className="p-6 md:p-8 flex flex-col gap-6">
                            {/* Back to home */}
                            <Link href={"/"} className="flex items-center gap-0 text-sm text-muted-foreground w-min p-0">
                                <ArrowLeft className="size-4" />
                                <span>Home</span>
                            </Link>

                            {/* Title */}
                            <div className="flex flex-col items-center text-center">
                                <h1 className="text-2xl font-bold">Welcome back</h1>
                                <p className="text-muted-foreground text-balance">Signin with Google/Github</p>
                            </div>

                            {/* Social login */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Button
                                    variant="outline"
                                    type="button"
                                    className="w-full cursor-pointer h-42 flex flex-col"
                                    onClick={() => {
                                        setIsLoading(true);
                                        signInWithGoogle();
                                    }}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                        <path
                                            d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                                            fill="currentColor"
                                        />
                                    </svg>
                                    <div className="text-accent-foreground p-2 text-sm font-light">Login with Google</div>
                                </Button>

                                <Button
                                    variant="outline"
                                    type="button"
                                    className="w-full cursor-pointer h-42 flex flex-col"
                                    onClick={async () => {
                                        setIsLoading(true);
                                        await signInWithGithub();
                                        setIsLoading(false);
                                    }}
                                >
                                    <GithubIcon strokeWidth={2.5} />
                                    <div className="text-accent-foreground p-2 text-sm font-light">Login with Github</div>
                                </Button>
                            </div>

                            {/* Footer link */}
                            <div className="text-center text-sm">
                                Don&apos;t have an account?{" "}
                                <Link href="/login" className="underline underline-offset-4">
                                    Login
                                </Link>
                            </div>
                        </form>
                    </Form>

                    {/* Side image */}
                    <div className="bg-muted relative hidden md:block">
                        <Image
                            src="/placeholder.jpg"
                            width={1000}
                            height={1000}
                            alt="Image"
                            className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.9] dark:saturate-90"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Footer credits */}
            <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
                <span className="hidden md:block">
                    Crafted with ❤️ by{" "}
                    <a
                        href="https://github.com/ayushsingh-ayushsingh"
                        className="underline"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Ayush Singh
                    </a>{" "}
                    | &copy; {new Date().getFullYear()} All rights reserved.
                </span>
                <span className="block md:hidden">
                    Crafted with ❤️ by{" "}
                    <a
                        href="https://github.com/ayushsingh-ayushsingh"
                        className="underline"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Ayush Singh
                    </a>
                </span>
            </div>
        </div>
    );
}

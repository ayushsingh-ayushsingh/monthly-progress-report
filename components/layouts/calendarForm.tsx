"use client";

import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { Bot } from "lucide-react";
import { client } from "@/lib/hono-client";

export default function CalenderForm({
    userId,
    date,
    description,
    remark,
    onUpdated,
}: {
    userId: string;
    description: string;
    remark: string;
    date: Date;
    onUpdated: () => void;
}) {
    const [loading, setLoading] = useState(false);
    const [isAiResponseLoading, setIsAiResponseLoading] = useState(false);

    const formSchema = z.object({
        description: z.string().min(3),
        remark: z.string(),
        isHoliday: z.boolean().default(false).optional(),
    });

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            description: description || "",
            remark: remark || "",
            isHoliday: false,
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true);
        try {
            const res = await client.api.saveDailyProgress.$post({
                json: {
                    user_id: userId,
                    description: values.description,
                    remark: values.remark,
                    date: date.getDate(),
                    month: date.getMonth() + 1,
                    year: date.getFullYear(),
                },
            });

            const data = await res.json();
            if (data.success) {
                toast.success("Saved successfully!");
                onUpdated();
            } else {
                toast.error("An error occured");
            }
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    }

    function onReset() {
        form.reset();
        form.clearErrors();
    }

    async function getAiDescription() {
        setIsAiResponseLoading(true);
        try {
            const res = await client.api.getAIResponse.$post({
                json: {
                    prompt: form.getValues("description"),
                    userId,
                },
            });
            const data = await res.json();
            if (!data.success) {
                toast.error(`Failed: ${data.message}`);
            } else {
                form.setValue("description", data.response);
            }
        } catch (error) {
            console.error(error);
            toast.error("Error occured!");
        }
        setIsAiResponseLoading(false);
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} onReset={onReset} className="space-y-8">
            <div className="grid grid-cols-12 gap-4">
                <Controller
                    control={form.control}
                    name="description"
                    render={({ field, fieldState }) => (
                        <Field
                            className="col-span-12 col-start-auto flex self-end flex-col gap-2 space-y-0 items-start"
                            data-invalid={fieldState.invalid}
                        >
                            <FieldLabel className="flex shrink-0">Description</FieldLabel>

                            <div className="flex gap-2">
                                <Input
                                    key="text-input-0"
                                    disabled={isAiResponseLoading}
                                    placeholder="Raipur visit for SNA Sparsh Karyashala"
                                    type="text"
                                    className=""
                                    {...field}
                                />
                                {form.getValues("description")?.trim() && (
                                    <Button
                                        size={"icon"}
                                        type="button"
                                        disabled={isAiResponseLoading}
                                        onClick={getAiDescription}
                                    >
                                        <Bot />
                                    </Button>
                                )}
                                <AlertDialog>
                                    {!form.getValues("description")?.trim() && (
                                        <AlertDialogTrigger asChild>
                                            <Button size={"icon"} type="button">
                                                <Bot />
                                            </Button>
                                        </AlertDialogTrigger>
                                    )}
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>How to use AI?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                Click on AI button after filling description in your own language to make it
                                                formal and appealing. Currently, AI has a daily limit of 5.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogAction>Continue</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>

                            {fieldState.invalid && <FieldError className="w-xs" errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="remark"
                    render={({ field, fieldState }) => (
                        <Field
                            className="col-span-12 col-start-auto flex self-end flex-col gap-2 space-y-0 items-start"
                            data-invalid={fieldState.invalid}
                        >
                            <FieldLabel className="flex shrink-0">Remark (optional)</FieldLabel>

                            <Input key="text-input-1" placeholder="" type="text" className="" {...field} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="isHoliday"
                    render={({ field, fieldState }) => (
                        <Field
                            className="col-span-12 col-start-auto flex self-end flex-col gap-2 space-y-0 items-start"
                            data-invalid={fieldState.invalid}
                        >
                            <FieldLabel className="hidden shrink-0">Holiday</FieldLabel>

                            <div
                                key="switch-0"
                                className="border-0 p-0 w-full flex justify-between items-center has-data-[state=checked]:border-primary"
                            >
                                <div className="grid gap-1.5 leading-none">
                                    <FieldLabel>Holiday</FieldLabel>
                                    <p className="text-sm text-muted-foreground">Fills description as &quot;Holiday&quot;</p>
                                </div>
                                <Switch
                                    id="switch-0"
                                    checked={field.value}
                                    onCheckedChange={(checked) => {
                                        field.onChange(checked);

                                        if (checked) {
                                            form.setValue("description", "Holiday");
                                        }
                                    }}
                                />
                            </div>

                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <Button
                    key="submit-button-0"
                    id="submit-button-0"
                    name=""
                    className="col-span-12 col-start-auto flex self-end flex-col gap-2 space-y-0 items-center"
                    type="submit"
                    variant="default"
                >
                    {loading ? "Saving..." : "Submit"}
                </Button>
            </div>
        </form>
    );
}

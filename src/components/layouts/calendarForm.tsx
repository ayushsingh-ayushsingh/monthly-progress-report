import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { useReportStore } from "@/store/reportStore";
import type { MonthlyReport } from "@/lib/types";

// ----------------------
// Use centralized store for persistence
// ----------------------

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
  const [isAiResponseLoading] = useState(false); // AI disabled

  const formSchema = z.object({
    description: z.string().min(3),
    remark: z.string().optional(),
    isHoliday: z.boolean().default(false).optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: description || "",
      remark: remark || "",
      isHoliday: description === "Holiday",
    },
  });

  // ----------------------
  // Save locally
  // ----------------------
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    try {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const payload: MonthlyReport = {
        date: day,
        month,
        year,
        description: values.description,
        remark: values.remark ?? "",
      };

      const { saveDayEntry } = useReportStore.getState();
      if (saveDayEntry) {
        await saveDayEntry(payload);
      } else {
        // Fallback: direct localStorage write
        const key = `mpr:monthData:${userId}:${year}:${month}`;
        try {
          const raw = localStorage.getItem(key);
          const arr: MonthlyReport[] = raw ? JSON.parse(raw) : [];
          const idx = arr.findIndex((d) => d.date === day && d.month === month && d.year === year);
          if (idx >= 0) arr[idx] = payload; else arr.push(payload);
          arr.sort((a,b)=>a.date-b.date);
          localStorage.setItem(key, JSON.stringify(arr));
        } catch (e) {
          console.error(e);
        }
      }

      toast.success("Saved successfully!");
      onUpdated();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save data");
    }

    setLoading(false);
  }

  function onReset() {
    form.reset();
    form.clearErrors();
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      onReset={onReset}
      className="space-y-8"
    >
      <div className="grid grid-cols-12 gap-4">
        {/* Description */}
        <Controller
          control={form.control}
          name="description"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-12 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Description</FieldLabel>

              <div className="flex gap-2 w-full">
                <Input
                  disabled={isAiResponseLoading}
                  placeholder="Raipur visit for SNA Sparsh Karyashala"
                  {...field}
                />
              </div>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Remark */}
        <Controller
          control={form.control}
          name="remark"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-12 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Remark (optional)</FieldLabel>
              <Input {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Holiday */}
        <Controller
          control={form.control}
          name="isHoliday"
          render={({ field }) => (
            <Field className="col-span-12 flex flex-col gap-2 items-start">
              <div className="w-full flex justify-between items-center">
                <div className="grid gap-1.5">
                  <FieldLabel>Holiday</FieldLabel>
                  <p className="text-sm text-muted-foreground">
                    Fills description as &quot;Holiday&quot;
                  </p>
                </div>
                <Switch
                  checked={field.value}
                  onCheckedChange={(checked) => {
                    field.onChange(checked);
                    if (checked) {
                      form.setValue("description", "Holiday");
                    }
                  }}
                />
              </div>
            </Field>
          )}
        />

        {/* Submit */}
        <Button className="col-span-12" type="submit">
          {loading ? "Saving..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { OtherData } from "@/lib/types";

const formSchema = z.object({
  heading: z.string().min(3).optional(),
  projectName: z.string().min(1, "Project name is required"),
  employeeName: z.string().min(1, "Employee name is required"),
  designation: z.string().min(1, "Designation is required"),
  place: z.string().min(1, "Place is required"),
  totalCL: z
    .string()
    .regex(/^\d+$/, "Total CL must be >= 0")
    .optional()
    .or(z.literal("")),
  totalLeaves: z
    .string()
    .regex(/^\d+$/, "Total leaves must be >= 0")
    .optional()
    .or(z.literal("")),
  netWorkingDays: z
    .string()
    .regex(/^\d+$/, "Net working days must be >= 0")
    .optional()
    .or(z.literal("")),
  employeeSignatureLabel: z
    .string()
    .min(1, "Employee signature label is required"),
  officerSignatureLabel: z
    .string()
    .min(1, "Officer signature label is required"),
});

export type FormSchemaType = z.infer<typeof formSchema>;

interface UsersOtherInformationProps {
  userId: string;
  data: OtherData;
  onSubmit: (values: FormSchemaType) => Promise<void>;
}

export default function UsersOtherInformation({
  userId,
  data,
  onSubmit,
}: UsersOtherInformationProps) {
  const [loading, setLoading] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      heading: "",
      projectName: "",
      employeeName: "",
      designation: "",
      place: "",
      totalCL: "0",
      totalLeaves: "0",
      netWorkingDays: "0",
      employeeSignatureLabel: "",
      officerSignatureLabel: "Officer's Signature",
    },
  });

  useEffect(() => {
    form.setValue("designation", data.designation);
    form.setValue("employeeSignatureLabel", data.employeeSignatureLabel);
    form.setValue("heading", data.heading);
    form.setValue("officerSignatureLabel", data.officerSignatureLabel);
    form.setValue("place", data.place);
    form.setValue("projectName", data.project_name);
    form.setValue("employeeName", data.user_name);
    form.setValue("totalCL", data.totalCLTaken.toString());
    form.setValue("totalLeaves", data.totalLeaveTaken.toString());
    form.setValue("netWorkingDays", data.netWorkingDays.toString());
  }, [userId]);

  async function handleSubmit(values: FormSchemaType) {
    setLoading(true);
    await onSubmit(values);
    setLoading(false);
  }

  function onReset() {
    form.reset();
    form.clearErrors();
  }

  return (
    <form
      onSubmit={form.handleSubmit(handleSubmit)}
      onReset={onReset}
      className="space-y-8"
    >
      <div className="grid grid-cols-12 gap-x-2 gap-y-4">
        {/* Heading */}
        <Controller
          control={form.control}
          name="heading"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-12 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Heading</FieldLabel>
              <Input placeholder="Monthly Report - November 2025" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Project Name */}
        <Controller
          control={form.control}
          name="projectName"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-12 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Project Name</FieldLabel>
              <Input placeholder="Pradhan Mantri Aawas Yojna" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Employee Name */}
        <Controller
          control={form.control}
          name="employeeName"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Employee Name</FieldLabel>
              <Input placeholder="Shivnath Singh" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Designation */}
        <Controller
          control={form.control}
          name="designation"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Designation</FieldLabel>
              <Input placeholder="Software Engineer" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Place */}
        <Controller
          control={form.control}
          name="place"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Place</FieldLabel>
              <Input placeholder="Raipur" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Total CL */}
        <Controller
          control={form.control}
          name="totalCL"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Total CL</FieldLabel>
              <Input placeholder="2" {...field} type="number" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Total Leaves */}
        <Controller
          control={form.control}
          name="totalLeaves"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Total Leaves</FieldLabel>
              <Input placeholder="3" {...field} type="number" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Net Working Days */}
        <Controller
          control={form.control}
          name="netWorkingDays"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Net Working Days</FieldLabel>
              <Input placeholder="25" {...field} type="number" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Employee Signature Label */}
        <Controller
          control={form.control}
          name="employeeSignatureLabel"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Employee Label</FieldLabel>
              <Input placeholder="CLTC Expert" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Officer Signature Label */}
        <Controller
          control={form.control}
          name="officerSignatureLabel"
          render={({ field, fieldState }) => (
            <Field
              className="col-span-6 flex flex-col gap-2 items-start"
              data-invalid={fieldState.invalid}
            >
              <FieldLabel>Officer Label</FieldLabel>
              <Input placeholder="Officer" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Submit Button */}
        <Button
          key="submit-button-0"
          id="submit-button-0"
          className="col-span-12 flex justify-center mt-4"
          type="submit"
          variant="default"
          disabled={loading}
        >
          {loading ? "Saving..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}

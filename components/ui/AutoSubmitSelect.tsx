"use client";

import type { ComponentProps } from "react";

/** A native select that submits its GET form on change. Works without JS via the form's submit button. */
export function AutoSubmitSelect(props: ComponentProps<"select">) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}

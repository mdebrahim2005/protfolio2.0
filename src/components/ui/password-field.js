"use client";

import { useState } from "react";
import { Field } from "./field";
import { EyeIcon, EyeOffIcon } from "./icons";

// A password input with a button that shows what was typed.
export function PasswordField(props) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOffIcon : EyeIcon;

  return (
    <Field
      {...props}
      type={isVisible ? "text" : "password"}
      spellCheck={false}
      autoCapitalize="none"
      action={
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={isVisible ? "Hide password" : "Show password"}
          className="grid size-11 cursor-pointer place-items-center rounded-control text-muted transition-colors hover:text-foreground"
        >
          <Icon className="size-5" />
        </button>
      }
    />
  );
}

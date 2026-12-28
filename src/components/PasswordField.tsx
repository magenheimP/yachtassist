import { useTranslations } from "next-intl";
import { control, fieldLabel } from "@/components/CalculatorParts";

// Shows where the password goes. Deliberately uncontrolled and without a name:
// the trial version never reads, sends or stores what's typed.
export function PasswordField({ id }: { id: string }) {
  const t = useTranslations("LogIn");
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {t("passwordLabel")}
      </label>
      <input
        id={id}
        type="password"
        required
        autoComplete="off"
        aria-describedby={`${id}-note`}
        className={`${control} mt-2.5`}
      />
      <p id={`${id}-note`} className="mt-2 text-sm text-ink-soft">
        {t("passwordNote")}
      </p>
    </div>
  );
}

"use client";
import { useState } from "react";
import { useParams, usePathname } from "next/navigation";

// Where the form is sent (POST, JSON). Point it to your backend route.
const INQUIRY_ENDPOINT = "/api/inquiry";

const TEXT = {
  en: {
    title: "Inquire",
    firstName: "First name",
    lastName: "Last name",
    phone: "Phone number",
    email: "Email address",
    broker: "Broker name (optional)",
    cancel: "Cancel",
    send: "Send inquiry",
    sending: "Sending...",
    note: "El-Manara's sales team will contact you about this apartment.",
    required: "This field is required",
    badEmail: "Enter a valid email address",
    badPhone: "Enter a valid phone number",
    failed: "Something went wrong. Please try again.",
    thanksTitle: "Thank you",
    thanksText: "We received your inquiry. Our sales team will contact you soon.",
    close: "Close",
  },
  ar: {
    title: "استفسر",
    firstName: "الاسم الأول",
    lastName: "اسم العائلة",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني",
    broker: "اسم الوسيط (اختياري)",
    cancel: "إلغاء",
    send: "إرسال الاستفسار",
    sending: "جارٍ الإرسال...",
    note: "سيتواصل معك فريق مبيعات المنارة بخصوص هذه الشقة.",
    required: "هذا الحقل مطلوب",
    badEmail: "أدخل بريدًا إلكترونيًا صحيحًا",
    badPhone: "أدخل رقم هاتف صحيحًا",
    failed: "حدث خطأ. حاول مرة أخرى.",
    thanksTitle: "شكرًا لك",
    thanksText: "تم استلام استفسارك، وسيتواصل معك فريق المبيعات قريبًا.",
    close: "إغلاق",
  },
};

// ---- sizes (the rem scale of your site: big for the large screen) ----
const labelCls =
  "block mb-[1rem] text-[2.2rem] max-[1100px]:text-[4.4rem] max-[700px]:text-[3.4rem] opacity-70";
const inputCls =
  "w-full bg-white text-[#003349] outline-none border border-[#003349]/10 focus:border-[#17324A] " +
  "h-[8.4rem] px-[2.6rem] text-[3rem] rounded-[2.2rem] " +
  "max-[1100px]:h-[16rem] max-[1100px]:px-[4.4rem] max-[1100px]:text-[5.6rem] max-[1100px]:rounded-[4.4rem] " +
  "max-[700px]:h-[12rem] max-[700px]:px-[3.4rem] max-[700px]:text-[4.2rem] max-[700px]:rounded-[3.4rem] " +
  "duration-200";
const errorCls =
  "mt-[0.8rem] text-[2rem] max-[1100px]:text-[3.8rem] max-[700px]:text-[3rem] text-[#c0392b]";
const buttonCls =
  "flex-1 flex items-center justify-center cursor-pointer font-semibold " +
  "h-[8.6rem] text-[3rem] rounded-full " +
  "max-[1100px]:h-[16rem] max-[1100px]:text-[5.6rem] " +
  "max-[700px]:h-[12rem] max-[700px]:text-[4.2rem] " +
  "duration-300 disabled:opacity-60 disabled:cursor-not-allowed";

type Values = {
  firstName: string;
  lastName: string;
  code: string;
  phone: string;
  email: string;
  broker: string;
};
type Errors = Partial<Record<keyof Values, string>>;

export default function InquiryForm({
  unit,
  onClose,
}: {
  unit?: string; // optional: the apartment / building the visitor asks about
  onClose: () => void;
}) {
  const params = useParams();
  const pathname = usePathname();
  const isAr = params.locale === "ar";
  const x = isAr ? TEXT.ar : TEXT.en;

  const [values, setValues] = useState<Values>({
    firstName: "",
    lastName: "",
    code: "+20",
    phone: "",
    email: "",
    broker: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  );

  const set = (key: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!values.firstName.trim()) e.firstName = x.required;
    if (!values.lastName.trim()) e.lastName = x.required;
    const digits = values.phone.replace(/\D/g, "");
    if (!values.phone.trim()) e.phone = x.required;
    else if (digits.length < 7 || digits.length > 13) e.phone = x.badPhone;
    if (!values.email.trim()) e.email = x.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      e.email = x.badEmail;
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setStatus("sending");
    try {
      const res = await fetch(INQUIRY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: values.firstName.trim(),
          lastName: values.lastName.trim(),
          phone: `${values.code.trim()}${values.phone.replace(/\D/g, "")}`,
          email: values.email.trim(),
          broker: values.broker.trim(),
          unit: unit ?? "",
          locale: params.locale,
          page: pathname,
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  // ---------- success message ----------
  if (status === "done") {
    return (
      <div className="flex flex-col items-center text-center gap-[3rem] py-[4rem] max-[1100px]:gap-[6rem]">
        <div className="font-serif text-[7rem] max-[1100px]:text-[13rem] max-[700px]:text-[9rem] leading-none">
          {x.thanksTitle}
        </div>
        <p className="text-[3rem] max-[1100px]:text-[5.6rem] max-[700px]:text-[4.2rem] opacity-80 max-w-[80rem] max-[1100px]:max-w-none">
          {x.thanksText}
        </p>
        <button
          type="button"
          onClick={onClose}
          className={`${buttonCls} flex-none px-[8rem] bg-[#17324A] hover:bg-[#003349] text-white`}
        >
          {x.close}
        </button>
      </div>
    );
  }

  // ---------- the form ----------
  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col gap-[2.6rem] max-[1100px]:gap-[5rem] max-[700px]:gap-[3.6rem]"
    >
      {/* First / last name */}
      <div className="grid grid-cols-2 gap-[2.4rem] max-[1100px]:gap-[4rem]">
        <div>
          <label htmlFor="inq-first" className={labelCls}>
            {x.firstName}
          </label>
          <input
            id="inq-first"
            autoFocus
            autoComplete="given-name"
            value={values.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            className={inputCls}
          />
          {errors.firstName && <div className={errorCls}>{errors.firstName}</div>}
        </div>
        <div>
          <label htmlFor="inq-last" className={labelCls}>
            {x.lastName}
          </label>
          <input
            id="inq-last"
            autoComplete="family-name"
            value={values.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            className={inputCls}
          />
          {errors.lastName && <div className={errorCls}>{errors.lastName}</div>}
        </div>
      </div>

      {/* Phone: country code + number */}
      <div>
        <label htmlFor="inq-phone" className={labelCls}>
          {x.phone}
        </label>
        <div className="flex gap-[1.8rem] max-[1100px]:gap-[3rem]" dir="ltr">
          <input
            aria-label="Country code"
            inputMode="tel"
            value={values.code}
            onChange={(e) => set("code", e.target.value)}
            className={`${inputCls} !w-[16rem] max-[1100px]:!w-[30rem] max-[700px]:!w-[22rem] text-center px-[1rem] max-[1100px]:px-[1rem] shrink-0`}
          />
          <input
            id="inq-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            className={inputCls}
          />
        </div>
        {errors.phone && <div className={errorCls}>{errors.phone}</div>}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="inq-email" className={labelCls}>
          {x.email}
        </label>
        <input
          id="inq-email"
          type="email"
          autoComplete="email"
          dir="ltr"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          className={`${inputCls} ${isAr ? "text-end" : ""}`}
        />
        {errors.email && <div className={errorCls}>{errors.email}</div>}
      </div>

      {/* Broker (optional) */}
      <div>
        <label htmlFor="inq-broker" className={labelCls}>
          {x.broker}
        </label>
        <input
          id="inq-broker"
          value={values.broker}
          onChange={(e) => set("broker", e.target.value)}
          className={inputCls}
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-[2rem] max-[1100px]:gap-[3.4rem] mt-[0.6rem]">
        <button
          type="button"
          onClick={onClose}
          className={`${buttonCls} border border-[#003349]/40 text-[#003349] dark:text-white dark:border-white/40 hover:bg-[#003349]/10 !flex-[0.8]`}
        >
          {x.cancel}
        </button>
        <button
          type="submit"
          disabled={status === "sending"}
          className={`${buttonCls} !flex-[1.6] bg-[#17324A] hover:bg-[#003349] text-white`}
        >
          {status === "sending" ? x.sending : x.send}
        </button>
      </div>

      {status === "error" && (
        <div className={`${errorCls} text-center`}>{x.failed}</div>
      )}

      <p className="text-[2.2rem] max-[1100px]:text-[4.2rem] max-[700px]:text-[3.2rem] opacity-70">
        {x.note}
      </p>
    </form>
  );
}
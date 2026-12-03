export function PhoneLink({ phone }: { phone: string }) {
  const pretty = phone.length === 10 ? `${phone.slice(0, 5)} ${phone.slice(5)}` : phone;
  return (
    <a href={`tel:+91${phone}`} className="font-semibold text-paddy underline underline-offset-4">
      {pretty}
    </a>
  );
}

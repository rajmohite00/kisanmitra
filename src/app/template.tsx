export default function RootTemplate({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="km-page-transition">{children}</div>;
}

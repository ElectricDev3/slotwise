import { BookingPageView } from "@/components/BookingPageView";

export default async function PublicBookingPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  return <BookingPageView slug={slug} />;
}

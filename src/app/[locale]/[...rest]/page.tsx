import { notFound } from "next/navigation";

// Any address no other page answers: the site's own "not found" page, with the
// header and footer, instead of the framework's blank one.
export default function UnknownPage() {
  notFound();
}

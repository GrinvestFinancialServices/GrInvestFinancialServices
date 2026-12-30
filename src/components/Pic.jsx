import Image from "next/image";
import { Fragment } from "react";

/** A picture that can be changed in the admin panel. Uploaded ones are already small, so they are shown as they are. */
export default function Pic({ src, alt = "", ...rest }) {
  return <Image src={src} alt={alt} unoptimized={src.startsWith("/api/") || src.endsWith(".svg")} {...(rest.preload && { fetchPriority: "high" })} {...rest} />;
}
/** Text from the admin panel in which a new line is a new line on the page. */
export const Lines = ({ children }) => children.split("\n").map((t, i) => <Fragment key={i}>{i > 0 && <br />}{t}</Fragment>);

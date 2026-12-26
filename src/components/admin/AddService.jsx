"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import Popup from "@/components/Popup";
import { addServiceAction } from "@/app/admin/actions";
import { box } from "./box";
import { ActionForm } from "./Form";
import { IconPick } from "./PageFields";

/** Asks for the name and a short text, and then opens the editor of the new page. */
export default function AddService() {
  const router = useRouter(), [icon, setIcon] = useState("star");
  return (
    <Popup label={<><Plus className="size-4" /> Add Service</>} title="Add a service" text="The new page starts with general texts and stays hidden until you show it.">
      <ActionForm action={addServiceAction} submit="Add and Edit Page" busy="Adding…" onDone={(r) => router.push(r.go)}>
        <div className="grid gap-4">
          <label><b className="text-navy">Name</b><input name="title" maxLength={60} required placeholder="Travel Insurance" className={box} /></label>
          <label><b className="text-navy">Short text on the card</b><input name="short" maxLength={100} required placeholder="Travel in India and abroad with less worry" className={box} /></label>
          <label><b className="text-navy">Introduction (optional)</b><textarea name="intro" rows={3} maxLength={1200} className={box} /></label>
          <input type="hidden" name="icon" value={icon} /><IconPick f={{ label: "Icon" }} value={icon} set={setIcon} />
        </div>
      </ActionForm>
    </Popup>
  );
}

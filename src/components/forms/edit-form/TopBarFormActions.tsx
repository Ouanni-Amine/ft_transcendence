// =============================================================================
// TopBarFormActions  —  the buttons on the right of the top bar
//
// It reads `actions` from FormActionsContext (put there by the current page)
// and draws the buttons for that page:
//   - forms list → Import + New form          (admins only: canCreate)
//   - editor     → Unsaved changes · Copy link · Preview · Publish · Save
//   - any other page (actions = null) → nothing
// It owns no logic of its own: each button calls the page's function.
// =============================================================================

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useForm } from "@/contexts/FormActionsContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { Link as LinkIcon, Plus, Upload } from "lucide-react";
import CopyButton from "@/components/ui-custom/CopyButton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChangeEvent, useRef, useState } from "react";
import { QuestionsArraySchema } from "@/schemas/form.schema";
import { toast } from "sonner";
import { createNewForm, deleteForm, saveForm } from "@/server/actions/form.actions";
import { useRouter } from "next/navigation";

// Import a form from a JSON file made by "Export form as JSON".
// The real <input type="file"> is hidden; the button opens it.
const ImportFormButton = ({ orgId }: { orgId: string }) => {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  // Steps: read file → check it with zod → create an empty form →
  // save the questions into it → open it in the editor.
  const importFile = async (file: File) => {
    try {
      // JSON.parse throws on a non-JSON file → caught below ("Can not read")
      const data = JSON.parse(await file.text());
      const result = QuestionsArraySchema.safeParse(data);
      if (!result.success) {
        toast.error("Invalid file: " + result.error.issues[0].message);
        return;
      }

      // createNewForm is admin-only on the server, so authors can't import
      const newForm = await createNewForm({ orgId });
      if (!newForm.form) {
        toast.error("Can not create the form");
        return;
      }

      // The file has no ids. "quest-..." ids tell saveForm these questions
      // are NEW and must be created (not updated).
      const saved = await saveForm({
        formId: newForm.form.id,
        data: {
          title: result.data.title,
          questions: result.data.questions.map((q, i) => ({
            ...q,
            id: `quest-${Date.now()}-${i}`,
          })),
        },
      });
      // If saving fails, delete the empty form so no "Untitled" is left behind
      if (!saved.ok) {
        await deleteForm(newForm.form.id); 
        toast.error(saved.error ?? "Can not import the form");
        return;
      }

      toast.success("Form imported");
      router.push(`/organizations/${orgId}/forms/${newForm.form.id}/edit`);
    } catch {
      toast.error("Can not read this file");
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset the input: otherwise picking the same file again fires no onChange
    e.target.value = ""; 
    if (!file) return;

    setImporting(true);
    await importFile(file);
    setImporting(false);
  };

  return (
    <>
      {/* The real file picker is hidden (its default look can't be styled);
        the button below opens it through the ref */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button
        variant="ghost"
        onClick={() => fileInputRef.current?.click()}
        disabled={importing}
        className="font-semibold"
      >
        {importing ? <Spinner /> : <Upload />}
        {importing ? "Importing" : "Import"}
      </Button>
    </>
  );
};

// The component placed in the top bar (AppTopbar)
export const TopBarFormActions = () => {
  const { actions } = useForm();

  // No page has sent buttons (dashboard, settings...) → draw nothing
  if (!actions) return null;

  // ---- Forms list page ----
  // After checking `page`, TypeScript knows which fields `actions` has
  if (actions.page === "list") {
    // Authors (EDITOR role) can't create forms: no buttons for them
    if (!actions.canCreate) return null;
    return (
      <div className="flex items-center gap-1">
        <ImportFormButton orgId={actions.orgId} />
        <Button
          onClick={() => actions.onCreate()}
          disabled={actions.creating}
          className="font-semibold"
        >
          {actions.creating ? <Spinner /> : <Plus />}
          New form
        </Button>
      </div>
    );
  }

  // ---- Editor page ----
  // Each button is built once in a variable, because it's used twice:
  // in the mobile layout and in the desktop layout below.
  const saveButton = (
    <Button
      size={"sm"}
      onClick={() => actions.onSave()}
      disabled={actions.saving}
      className="font-semibold"
    >
      {actions.saving ? <Spinner /> : <></>}
      {actions.saving ? "Saving" : "Save"}
    </Button>
  );

  // PUBLISHED → "Unpublish" (back to draft), otherwise → "Publish"
  const publishButton =
    actions.status == "PUBLISHED" ? (
      <Button
        size={"sm"}
        variant={"ghost"}
        onClick={() => actions.onUnpublish()}
        disabled={actions.publishing}
        className="font-semibold"
      >
        {actions.publishing ? <Spinner /> : ""}
        {actions.publishing ? "Unpublishing" : "Unpublish"}
      </Button>
    ) : (
      <Button
        variant={"ghost"}
        onClick={() => actions.onPublish()}
        disabled={actions.publishing}
        className="font-semibold"
      >
        {actions.publishing ? <Spinner /> : ""}
        {actions.publishing ? "Publishing" : "Publish"}
      </Button>
    );

  // Copies the public URL (/f/<id>). CopyButton doesn't pass the tooltip's
  // props to its <Button>, so the tooltip trigger is a <span> around it.
  const copyLinkButton = (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <CopyButton
            size={"icon-sm"}
            textToCopy={`${process.env.NEXT_PUBLIC_URL}/f/${actions.formId}`}
            icon={<LinkIcon />}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>Copy form link</TooltipContent>
    </Tooltip>
  );

  return (
    <div className="flex items-center gap-1">
      {/* Mobile: Save + a "More" menu with Publish and Preview */}
      <div className="flex items-center gap-1 md:hidden">
        {saveButton}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="font-semibold">
              More
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              {actions.status == "PUBLISHED" ? (
                <DropdownMenuItem
                  onClick={actions.onUnpublish}
                  disabled={actions.publishing}
                >
                  Unpublish
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={actions.onPublish}
                  disabled={actions.publishing}
                >
                  Publish
                </DropdownMenuItem>
              )}

              <DropdownMenuItem asChild>
                <Link href={`/f/${actions.formId}?preview=1`} target="_blank">
                  Preview
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Desktop: every button in a row.
        Preview opens /f/<id>?preview=1 in a new tab: the public form,
        but submitting it saves nothing. */}
      <div className="hidden items-center gap-0 md:flex">
        <span className="mr-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          {actions.isDirty ? "Unsaved changes" : ""}
        </span>

        {copyLinkButton}
        <Button size={"sm"} variant="ghost" className="font-semibold" asChild>
          <Link href={`/f/${actions.formId}?preview=1`} target="_blank">
            Preview
          </Link>
        </Button>

        {publishButton}
        {saveButton}
      </div>
    </div>
  );
};

export default TopBarFormActions;

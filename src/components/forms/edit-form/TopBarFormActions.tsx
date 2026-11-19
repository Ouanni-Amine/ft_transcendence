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
import { Link as LinkIcon, Plus } from "lucide-react";
import CopyButton from "@/components/ui-custom/CopyButton";

export const TopBarFormActions = () => {
  const { actions } = useForm();

  if (!actions) return null;

  if (actions.page === "list")
    return (
      <Button
        onClick={() => actions.onCreate()}
        disabled={actions.creating}
        className="font-semibold"
      >
        {actions.creating ? <Spinner /> : <Plus />}
        New form
      </Button>
    );

  // Editor: Save, Publish, Preview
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

  return (
    <div className="flex items-center gap-1">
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

      <div className="hidden items-center gap-0 md:flex">
        <span className="mr-2 flex items-center gap-1.5 text-sm text-muted-foreground">
          {actions.isDirty ? "Unsaved changes" : ""}
        </span>

        <CopyButton
          textToCopy={`${process.env.NEXT_PUBLIC_URL}/f/${actions.formId}`}
          icon={<LinkIcon />}
        />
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

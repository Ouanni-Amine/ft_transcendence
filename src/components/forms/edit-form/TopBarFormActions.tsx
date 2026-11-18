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
import { Plus } from "lucide-react";

export const TopBarFormActions = () => {
  const { actions } = useForm();

  if (!actions) return null;

  // Forms list: just a "New form" button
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
          <span
            className={
              actions.isDirty
                ? "size-1.5 rounded-full bg-amber-500"
                : "size-1.5 rounded-full bg-green-500"
            }
          />
          {actions.isDirty ? "Unsaved changes" : "Saved"}
        </span>
        <Button variant="ghost" className="font-semibold" asChild>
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

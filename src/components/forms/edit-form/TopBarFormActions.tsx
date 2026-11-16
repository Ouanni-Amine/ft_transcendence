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
import { Check } from "lucide-react";

export const TopBarFormActions = () => {
  const { actions } = useForm();

  if (!actions) return null;

  // Same Save button on mobile and desktop
  const saveButton = (
    <Button
      size="sm"
      onClick={() => actions.onSave()}
      disabled={actions.saving}
      className="font-semibold"
    >
      {actions.saving ? <Spinner /> : <Check />}
      {actions.saving ? "Saving" : "Save"}
    </Button>
  );

  return (
    <div className="flex items-center gap-1">
      {/* Mobile: Save + a "more" menu */}
      <div className="flex items-center gap-1 md:hidden">
        {saveButton}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="ghost" className="font-semibold">
              More
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                Publish
              </DropdownMenuItem>
              <DropdownMenuItem>
                Preview
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Desktop: all buttons in a row */}
      <div className="hidden items-center gap-1 md:flex">
        <Button size="sm" variant="ghost" className="font-semibold">
          Preview
        </Button>
        <Button size="sm" variant="ghost" className="font-semibold">
          Publish
        </Button>
        {saveButton}
      </div>
    </div>
  );
};

export default TopBarFormActions;

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shiftsCount: number;
  wishesCount: number;
  onConfirm: () => void;
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  shiftsCount,
  wishesCount,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const totalCount = shiftsCount + wishesCount;
  
  const getDescription = () => {
    const parts: string[] = [];
    if (shiftsCount > 0) {
      parts.push(`${shiftsCount} maiņ${shiftsCount === 1 ? 'u' : 'as'}`);
    }
    if (wishesCount > 0) {
      parts.push(`${wishesCount} vēlm${wishesCount === 1 ? 'i' : 'es'}`);
    }
    return parts.join(' un ');
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Apstiprināt dzēšanu</AlertDialogTitle>
          <AlertDialogDescription>
            Vai tiešām vēlaties dzēst {getDescription()}? Šo darbību nevar atsaukt.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Atcelt</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Dzēst
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { router } from '@inertiajs/react';
import { useState } from 'react';

/** Confirms and performs a DELETE request. */
export function ConfirmDelete({ url, title, description, onClose }: { url: string | null; title: string; description: string; onClose: () => void }) {
    const [busy, setBusy] = useState(false);

    const confirm = () => {
        if (!url) return;
        setBusy(true);
        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setBusy(false);
                onClose();
            },
        });
    };

    return (
        <Dialog open={url !== null} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                <DialogFooter className="gap-2">
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="destructive" onClick={confirm} disabled={busy}>
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

import { useRef } from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dialog } from './Dialog';
import { Button } from '../Button';

beforeAll(() => {
  // jsdom has no showModal/close; open the element the way the browser does.
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) { this.removeAttribute('open'); };
});

describe('Dialog default focus (7.10, BUG-PKG-05)', () => {
  it('focuses the safe button, not the danger one placed first', () => {
    render(
      <Dialog open onClose={vi.fn()} title="لديك تغييرات غير محفوظة"
        actions={<><Button variant="danger">غادر دون حفظ</Button><Button variant="secondary">ابقَ هنا</Button></>}>
        نص
      </Dialog>,
    );
    expect(screen.getByRole('button', { name: 'ابقَ هنا', hidden: true })).toHaveFocus();
  });

  it('focuses the primary button when there is no destructive choice', () => {
    render(
      <Dialog open onClose={vi.fn()} title="عنوان"
        actions={<><Button>تم</Button><Button variant="secondary">إلغاء</Button></>}>
        نص
      </Dialog>,
    );
    expect(screen.getByRole('button', { name: 'تم', hidden: true })).toHaveFocus();
  });

  it('focuses initialFocus when the data-losing choice is not a danger button', () => {
    function OdometerDialog() {
      const review = useRef<HTMLButtonElement>(null);
      return (
        <Dialog open onClose={vi.fn()} title="القراءة أقل من السابقة" initialFocus={review}
          actions={<><Button>احفظ على أي حال</Button><Button ref={review} variant="secondary">راجع القراءة</Button></>}>
          نص
        </Dialog>
      );
    }
    render(<OdometerDialog />);
    expect(screen.getByRole('button', { name: 'راجع القراءة', hidden: true })).toHaveFocus();
  });
});

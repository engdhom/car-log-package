import { useState } from 'react';
import { Banner, Button, Dialog, OtpInput, useToast } from '../../src';
import { Example, Section } from '../Section';

export function FeedbackSection() {
  const { showToast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferCode, setTransferCode] = useState('');
  return (
    <Section id="feedback" title="التنبيهات">
      <Example name="Banner: success · warning · danger · info">
        <Banner status="success" title="تم تأكيد بريدك">سجّل الدخول للمتابعة.</Banner>
        <Banner status="warning">هذا البريد مسجّل مسبقًا. <a href="#login">سجّل الدخول</a></Banner>
        <Banner status="danger">البريد الإلكتروني أو كلمة المرور غير صحيحة</Banner>
        <Banner status="info">انتهت جلستك، سجّل الدخول من جديد.</Banner>
      </Example>
      <Example name="Toast: 4 ثوانٍ، واحد في كل مرة، يتوقف عند المرور عليه">
        <div className="row">
          <Button onClick={() => showToast({ message: 'تم حفظ بياناتك' })}>اعرض Toast</Button>
          <Button variant="secondary" onClick={() => showToast({ message: 'حُذف السجل', action: { label: 'تراجع', onClick: () => showToast({ message: 'تم التراجع' }) } })}>Toast مع تراجع</Button>
        </div>
      </Example>
      <Example name="Dialog: التركيز على «ابقَ هنا»، وEsc أو الضغط خارجه مثله">
        <Button variant="secondary" onClick={() => setDialogOpen(true)}>افتح النافذة</Button>
        <Dialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="لديك تغييرات غير محفوظة"
          actions={<>
            <Button variant="danger" onClick={() => setDialogOpen(false)}>غادر دون حفظ</Button>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>ابقَ هنا</Button>
          </>}
        >
          إذا غادرت الآن ستفقد التعديلات التي أجريتها على بياناتك.
        </Dialog>
      </Example>
      <Example name="Dialog wide 448 مع OtpInput بلا إعادة إرسال (FR-14)، وضيّق النافذة لترى الخانات تنكمش">
        <Button variant="secondary" onClick={() => setTransferOpen(true)}>أدخل رمز النقل</Button>
        <Dialog
          open={transferOpen}
          width="wide"
          onClose={() => setTransferOpen(false)}
          title="أدخل رمز النقل"
          actions={<>
            <Button onClick={() => setTransferOpen(false)}>تأكيد</Button>
            <Button variant="secondary" onClick={() => setTransferOpen(false)}>إلغاء</Button>
          </>}
        >
          <p>اكتب الرمز المكوّن من 8 أرقام الذي أعطاك إياه البائع.</p>
          <OtpInput label="رمز النقل" value={transferCode} onChange={setTransferCode} autoFocus />
        </Dialog>
      </Example>
    </Section>
  );
}

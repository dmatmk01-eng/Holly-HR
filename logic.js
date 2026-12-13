class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      role: 'emp', tab: 'home', clock: 'idle', station: false,
      form: null, file: false, toast: false, cutoff: 'd25', acc: false,
      myReqs: [
        { type: 'ลาป่วย', detail: '3 ธ.ค. 2569 · แนบใบรับรองแพทย์', chain: 'หัวหน้างาน ✓ · ผู้จัดการ ✓', status: 'อนุมัติ', tint: '#E6F6EF', ink: '#1E7A57' },
        { type: 'OT', detail: '28 พ.ย. 2569 · 17:00–20:00', chain: 'หัวหน้างาน ✓ · ผู้จัดการ ✓', status: 'อนุมัติ', tint: '#E6F6EF', ink: '#1E7A57' }
      ],
      decided: {}
    };
  }
  renderVals() {
    const s = this.state;
    const set = (o) => this.setState(o);
    const roles = {
      emp: { name: 'สมศรี', full: 'สมศรี ใจดี', role: 'ช่างประกอบ · ฝ่ายผลิต' },
      sup: { name: 'สมชาย', full: 'สมชาย รักงาน', role: 'หัวหน้างาน · ฝ่ายผลิต' },
      hr: { name: 'วิภา', full: 'วิภา มั่นคง', role: 'หัวหน้าฝ่ายบุคคล (HR)' }
    };
    const me = roles[s.role];
    const allowed = { emp: ['home', 'req', 'pay'], sup: ['home', 'req', 'approve', 'pay'], hr: ['home', 'req', 'approve', 'pay', 'report'] };
    const setRole = (r) => () => set({ role: r, tab: allowed[r].includes(s.tab) ? s.tab : 'home', form: null, toast: false });
    const pill = (r) => s.role === r ? ['#FFFFFF', '#2F5BEA'] : ['transparent', '#FFFFFF'];
    const col = (t) => s.tab === t ? '#2F5BEA' : '#7A8599';
    const go = (t) => () => set({ tab: t, form: null, toast: false, clock: s.clock === 'scan' ? 'idle' : s.clock });

    const typeList = [
      ['ลา', 'ลา (พักร้อน/กิจ/ป่วย)', '#EEF2FD', '#2F5BEA', 'ระบุเหตุผลการลา'],
      ['สาย', 'แจ้งมาสาย', '#FFF1E6', '#C2410C', 'เช่น รถติด อุบัติเหตุ'],
      ['OT', 'ขอ OT', '#E6F6EF', '#1E7A57', 'งานที่ต้องทำล่วงเวลา'],
      ['฿', 'เบิกเงินล่วงหน้า', '#FDF2F8', '#BE185D', 'จำนวนเงินและเหตุผล'],
      ['บิล', 'เบิกค่าใช้จ่าย', '#F4F0FF', '#6D28D9', 'แนบใบเสร็จ'],
      ['เวลา', 'แก้เวลาเข้า-ออก', '#ECFEFF', '#0E7490', 'ลืมสแกน / เครื่องขัดข้อง'],
      ['กะ', 'สลับกะ', '#F1F5F9', '#334155', 'สลับกับใคร วันไหน'],
      ['นอก', 'ทำงานนอกสถานที่', '#FEF9C3', '#854D0E', 'ไซต์งาน / ลูกค้า'],
      ['ของ', 'เบิกอุปกรณ์/ยูนิฟอร์ม', '#FFF7ED', '#9A3412', 'รายการ ขนาด จำนวน และเหตุผล เช่น ของเดิมชำรุด'],
      ['ออก', 'แจ้งลาออก', '#FDECEC', '#B42318', 'วันทำงานวันสุดท้ายและเหตุผล (แจ้งล่วงหน้าอย่างน้อย 30 วัน)']
    ];
    const types = typeList.map(([short, label, tint, ink, hint]) => ({ short, label, tint, ink, pick: () => set({ form: { label, hint }, file: false }) }));

    const baseQueue = [
      { id: 'q1', name: 'สมศรี ใจดี', when: 'ส่งเมื่อ 08:40', type: 'ลาป่วย', ink: '#2F5BEA', detail: '15–16 ธ.ค. 2569', file: 'ใบรับรองแพทย์.jpg', step: 'ขั้นที่ 1/2: หัวหน้างาน → ผู้จัดการ' },
      { id: 'q2', name: 'ประยุทธ ช่างไม้', when: 'ส่งเมื่อ 07:15', type: 'ขอ OT', ink: '#1E7A57', detail: '12 ธ.ค. 17:00–21:00 งานตู้บิวท์อิน', file: '', step: 'ขั้นที่ 1/2: หัวหน้างาน → ผู้จัดการ' },
      { id: 'q3', name: 'อนันต์ สีสวย', when: 'เมื่อวาน', type: 'เบิกค่าใช้จ่าย', ink: '#6D28D9', detail: 'ค่าน้ำมันไปไซต์ ฿640', file: 'ใบเสร็จปั๊ม.jpg', step: 'ขั้นที่ 2/2: ผู้จัดการ → HR' }
    ];
    const queue = baseQueue.map((q) => {
      const d = s.decided[q.id];
      return {
        ...q, hasFile: !!q.file, chain: q.step, open: !d, closed: !!d,
        result: d === 'ok' ? 'อนุมัติแล้ว · ส่งต่อขั้นถัดไปและแจ้งผู้ขอ' : 'ไม่อนุมัติ · แจ้งผู้ขอแล้ว',
        resultBg: d === 'ok' ? '#E6F6EF' : '#FDECEC', resultInk: d === 'ok' ? '#1E7A57' : '#B42318',
        approve: () => set({ decided: { ...s.decided, [q.id]: 'ok' } }),
        reject: () => set({ decided: { ...s.decided, [q.id]: 'no' } })
      };
    });
    const pendingCount = queue.filter((q) => q.open).length;

    const cut = {
      end: ['สิ้นเดือน', 'รอบนี้ 1–31 ธ.ค. 2569 · จ่าย 31 ธ.ค.'],
      d25: ['ทุกวันที่ 25', 'รอบนี้ 26 พ.ย.–25 ธ.ค. 2569 · จ่าย 28 ธ.ค.'],
      half: ['ครึ่งเดือน', 'ตัดวันที่ 15 และสิ้นเดือน · จ่าย 16 และ 1'],
      week: ['รายสัปดาห์ (รายวัน)', 'ตัดทุกศุกร์ · จ่ายทุกเสาร์ สำหรับช่างรายวัน']
    };
    const cutoffs = Object.keys(cut).map((k) => ({
      label: cut[k][0], pick: () => set({ cutoff: k }),
      border: s.cutoff === k ? '#2F5BEA' : '#E3E8F1', bg: s.cutoff === k ? '#EEF2FD' : '#FFFFFF', ink: s.cutoff === k ? '#2F5BEA' : '#0F1B2D'
    }));

    const isPayTab = s.tab === 'pay';
    return {
      roleEmp: setRole('emp'), roleSup: setRole('sup'), roleHr: setRole('hr'),
      bgEmp: pill('emp')[0], fgEmp: pill('emp')[1], bgSup: pill('sup')[0], fgSup: pill('sup')[1], bgHr: pill('hr')[0], fgHr: pill('hr')[1],
      initial: me.name.slice(0, 1), userName: me.name, userRole: me.role,
      isHome: s.tab === 'home', isReq: s.tab === 'req', isApprove: s.tab === 'approve',
      isSlip: isPayTab && s.role !== 'hr', isPayroll: isPayTab && s.role === 'hr', isReport: s.tab === 'report',
      isScan: s.clock === 'scan', notScan: s.clock !== 'scan',
      isStation: s.station, notStation: !s.station,
      clockTime: s.clock === 'done' ? '08:02' : '07:58',
      clockTag: s.clock === 'done' ? 'เข้างานแล้ว ตรงเวลา' : 'ยังไม่ลงเวลา',
      clockTagColor: s.clock === 'done' ? '#1E7A57' : '#C2410C',
      scanLabel: s.clock === 'done' ? 'สแกนหน้าออกงาน' : 'สแกนหน้าเข้างาน',
      stationLabel: s.station ? 'กลับเป็นโหมดมือถือส่วนตัว' : 'เปิดโหมด Station (เครื่องกลางบริษัท)',
      startScan: () => set({ clock: 'scan' }), cancelScan: () => set({ clock: 'idle' }), finishScan: () => set({ clock: 'done' }),
      toggleStation: () => set({ station: !s.station }),
      isLead: s.role !== 'emp', teamIn: s.role === 'hr' ? 182 : 18, teamLate: s.role === 'hr' ? 6 : 1, teamLeave: s.role === 'hr' ? 5 : 1, teamAbsent: s.role === 'hr' ? 3 : 0,
      types, myReqs: s.myReqs, noForm: !s.form, hasForm: !!s.form, showToast: s.toast,
      formTitle: s.form ? s.form.label : '', formHint: s.form ? s.form.hint : '',
      noFile: !s.file, hasFile: s.file, fileName: !s.form ? '' : s.form.label.indexOf('ค่าใช้จ่าย') >= 0 ? 'ใบเสร็จ.jpg' : s.form.label.indexOf('อุปกรณ์') >= 0 ? 'รูปของเดิมที่ชำรุด.jpg' : s.form.label.indexOf('ลาออก') >= 0 ? 'หนังสือลาออก.pdf' : 'ใบรับรองแพทย์.jpg',
      attach: () => set({ file: true }), removeFile: () => set({ file: false }), closeForm: () => set({ form: null }),
      submit: () => set({
        form: null, toast: true,
        myReqs: [{ type: s.form.label, detail: '15–16 ธ.ค. 2569' + (s.file ? ' · แนบไฟล์ 1 รายการ' : ''), chain: 'รอหัวหน้างาน · ผู้จัดการ · HR', status: 'รออนุมัติ', tint: '#FFF1E6', ink: '#C2410C' }, ...s.myReqs]
      }),
      queue, pendingCount,
      cutoffs, cutoffInfo: cut[s.cutoff][1],
      sendAcc: () => set({ acc: true }), accLabel: s.acc ? 'ส่งให้ฝ่ายบัญชีแล้ว · ไฟล์ธนาคาร + ภ.ง.ด.1 + สปส.' : 'ส่งสรุปให้ฝ่ายบัญชี', accBg: s.acc ? '#1E7A57' : '#2F5BEA',
      canApprove: s.role !== 'emp', isHr: s.role === 'hr',
      payLabel: s.role === 'hr' ? 'เงินเดือน' : 'สลิป',
      goHome: go('home'), goReq: go('req'), goApprove: go('approve'), goPay: go('pay'), goReport: go('report'),
      cHome: col('home'), cReq: col('req'), cApprove: col('approve'), cPay: col('pay'), cReport: col('report')
    };
  }
}

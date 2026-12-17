// VAALZO BillDesk sample testing helper.
// Mock backend checkoutUrl kudutha simulator page-ku redirect pannum.
// Real BillDesk UAT backend href + rdata kudutha form POST pannum.
// Secret keys inga varave koodadhu.

export type BillDeskPayInput = {
  amount: number
  customerName?: string
  phone?: string
  customerEmail?: string
}

export async function payWithBillDesk(input: BillDeskPayInput): Promise<void> {
  if (!input.amount || input.amount <= 0) throw new Error('Invalid order amount')

  const res = await fetch('/api/billdesk/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: input.amount,
      customerName: input.customerName || 'VAALZO Customer',
      phone: input.phone || '',
      customerEmail: input.customerEmail || '',
    }),
  })

  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.bdorderid || !data?.merchantId) {
    throw new Error(data?.message || data?.error || 'Unable to initiate BillDesk payment')
  }

  // Sample mock simulator
  if (typeof data.checkoutUrl === 'string' && data.checkoutUrl.startsWith('http://localhost:')) {
    window.location.href = data.checkoutUrl
    return
  }

  if (!(data.rdata || data.authToken)) {
    throw new Error('BillDesk redirect data missing')
  }

  const form = document.createElement('form')
  form.method = 'POST'
  form.action =
    typeof data.href === 'string' && data.href.startsWith('https://uat1.billdesk.com/')
      ? data.href
      : 'https://uat1.billdesk.com/u2/web/v1_2/embeddedsdk'

  const fields: Record<string, string> = {
    bdorderid: data.bdorderid,
    mercid: data.merchantId,
    rdata: data.rdata || data.authToken,
  }

  Object.entries(fields).forEach(([key, val]) => {
    const inputEl = document.createElement('input')
    inputEl.type = 'hidden'
    inputEl.name = key
    inputEl.value = val
    form.appendChild(inputEl)
  })

  document.body.appendChild(form)
  form.submit()
}
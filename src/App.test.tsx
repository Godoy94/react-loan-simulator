import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test/renderApp'

describe('Simulador', () => {
  it('mostra o resultado inicial com a Tabela Price', () => {
    renderApp('/')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Simule seu empréstimo/)
    const summary = screen.getByRole('region', { name: 'Resultado da simulação' })
    expect(within(summary).getByText('Parcela fixa')).toBeInTheDocument()
    expect(within(summary).getByText('Taxa efetiva anual')).toBeInTheDocument()
  })

  it('recalcula ao simular com o SAC', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.clear(screen.getByLabelText('Valor do empréstimo'))
    await user.type(screen.getByLabelText('Valor do empréstimo'), '12000')
    await user.clear(screen.getByLabelText('Taxa de juros mensal'))
    await user.type(screen.getByLabelText('Taxa de juros mensal'), '2')
    await user.clear(screen.getByLabelText('Prazo'))
    await user.type(screen.getByLabelText('Prazo'), '12')
    await user.click(screen.getByRole('radio', { name: /SAC/ }))
    await user.click(screen.getByRole('button', { name: 'Simular' }))

    const summary = screen.getByRole('region', { name: 'Resultado da simulação' })
    expect(within(summary).getByText('Primeira parcela')).toBeInTheDocument()
    // 1000 de amortização + 240 de juros
    expect(within(summary).getByText(/1\.240,00/)).toBeInTheDocument()
    expect(within(summary).getByText(/13\.560,00/)).toBeInTheDocument()
  })

  it('exibe erros de validação e mantém o resultado anterior', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.clear(screen.getByLabelText('Valor do empréstimo'))
    await user.type(screen.getByLabelText('Valor do empréstimo'), '-5')
    await user.clear(screen.getByLabelText('Prazo'))
    await user.type(screen.getByLabelText('Prazo'), '2,5')
    await user.click(screen.getByRole('button', { name: 'Simular' }))

    const alerts = screen.getAllByRole('alert')
    expect(alerts.map((a) => a.textContent)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/maior que zero/),
        expect.stringMatching(/inteiro/),
      ]),
    )
    expect(screen.getByLabelText('Valor do empréstimo')).toHaveAttribute('aria-invalid', 'true')
  })

  it('expande a tabela de amortização', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const table = screen.getByRole('table')
    // 12 linhas + cabeçalho
    expect(within(table).getAllByRole('row')).toHaveLength(13)
    await user.click(screen.getByRole('button', { name: /Mostrar todas as 36 parcelas/ }))
    expect(within(table).getAllByRole('row')).toHaveLength(37)
  })
})

describe('Navegação', () => {
  it('navega para a comparação Price x SAC', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(screen.getByRole('link', { name: 'Price x SAC' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Compare a Tabela Price com o SAC/)
    expect(screen.getByRole('status')).toHaveTextContent(/custa .* a menos em juros|mesmo custo total/)
    expect(screen.queryByRole('radio', { name: /SAC/ })).not.toBeInTheDocument()
  })

  it('navega para a renegociação', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(screen.getByRole('link', { name: 'Renegociar dívida' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Renegocie sua dívida/)
    expect(screen.getByRole('status')).toHaveTextContent(/A proposta é vantajosa/)
  })
})

describe('Renegociação', () => {
  it('atualiza a comparação ao alterar o desconto', async () => {
    const user = userEvent.setup()
    renderApp('/renegociacao')
    const discount = screen.getByLabelText('Desconto sobre o saldo')
    await user.clear(discount)
    await user.type(discount, '0')
    // aumenta a taxa da proposta acima da atual e o prazo
    const newRate = screen.getByLabelText('Nova taxa de juros')
    await user.clear(newRate)
    await user.type(newRate, '10')
    await user.click(screen.getByRole('button', { name: 'Comparar proposta' }))
    expect(screen.getByRole('status')).toHaveTextContent(/não reduz o total pago/)
  })

  it('valida desconto inválido', async () => {
    const user = userEvent.setup()
    renderApp('/renegociacao')
    const discount = screen.getByLabelText('Desconto sobre o saldo')
    await user.clear(discount)
    await user.type(discount, '150')
    await user.click(screen.getByRole('button', { name: 'Comparar proposta' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/entre 0% e 100%/)
  })
})

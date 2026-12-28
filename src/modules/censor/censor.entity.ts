import { EntitySchema } from 'typeorm'

export type CensorWord = {
  word: string
  isAllowed: boolean
}

export const CensorWordEntity = new EntitySchema<CensorWord>({
  name: 'CensorWord',
  tableName: 'censor_words',
  columns: {
    word: { type: 'text', primary: true },
    isAllowed: { name: 'is_allowed', type: 'boolean', default: false }
  }
})
/** 저장소에 있는 성경 데이터를 검사한다. 사용법: npm run bible:validate */
import { readBibleFiles } from './files.ts'
import { formatReport, isComplete, validateBible } from './validateBible.ts'

const { files, manifest } = await readBibleFiles()
const report = validateBible(files, manifest)
process.stdout.write(`${formatReport(report)}\n`)
if (!manifest) process.stdout.write('오류: manifest.json이 없거나 형식이 맞지 않음\n')
if (!manifest || !isComplete(report)) process.exitCode = 1

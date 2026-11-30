# 운체위키 제작 계약 (모든 에이전트 필독)

목표: DGIST CSE304 운영체제(Prof. Yongwoo Lee, OSTEP) 중간고사·퀴즈·과제1 범위를 **나무위키 스타일 단일 HTML 위키**로 만든다.
독자는 수강생 본인(3학년). 해설본이 "그림이 없고 변수를 까먹어서" 이해가 안 됐다는 피드백이 출발점 →
**① 그림/캡처/시뮬레이터 많이, ② 비유 많이, ③ 모든 변수·용어는 [[링크]]로 사전 문서에 연결.**

## 1. 파일 배치
```
위키/
├── build.py                 # src/* → index.html (단일 파일), 참조 이미지 복사, 깨진 링크 검사
├── index.html               # 생성물 (직접 편집 금지)
├── images/                  # build.py 가 scratchpad/slides 에서 참조된 것만 복사
└── src/
    ├── head.html            # <head> + CSS + 레이아웃 (컴구위키 계승)
    ├── renderer.js          # 위키 문법 → HTML, 네비/검색/목차
    ├── nav.js               # NAV_ORDER (사이드바 그룹/순서)
    ├── sims/_engine.js      # SimEngine (공용 스텝 실행기)
    ├── sims/*.js            # 시뮬레이터 각 1파일, SIMS["이름"] = {...}
    ├── anims/_anim_engine.js # AnimEngine (움직이는 그림 공용 재생기: 재생/정지/배속/스크러버)
    ├── anims/*.js           # 움직이는 그림 각 1파일, ANIMS["이름"] = {...} (§7)
    └── articles/*.wiki      # 문서 각 1파일
```
슬라이드 원본 PNG: `/private/tmp/claude-501/-Users-jangminjun-Library-CloudStorage-OneDrive---------Onedrive--03--Academic-Backup-----3-2-------/96ceee28-231f-4e7d-9c18-6b6ed12a7a3e/scratchpad/slides/` 에 `L{강}-{페이지 2자리}.png` (예: `L9-12.png`), 과제 PDF는 `A1-{pp}.png`, 2025F 중간 해설은 `SOL-{pp}.png`. 페이지 번호 = PDF 페이지(= 슬라이드 인쇄 번호와 동일).
슬라이드 텍스트: 같은 scratchpad 의 `pdftext/{N}-{Title}.txt` (pdftotext -layout, 페이지 구분 \f).

## 2. 문서 파일 형식 (`src/articles/{정렬번호}_{key}.wiki`)
```
key: 트랩
title: 트랩 (Trap)
category: 4강 LDE, 용어
---
(본문. 아래 문법)
```
- `key` = 다른 문서가 `[[key]]` 로 참조하는 문자열. **반드시 §5 의 정식 키 목록을 쓸 것** (새 키가 필요하면 목록 형식대로 추가하고 파일도 만들 것).
- `category` 는 쉼표 구분. 첫 항목은 강의(`N강 ...`) 또는 `과제1`/`시험`/`용어`.
- 파일명 정렬번호: 00 대문·안내, 10 1강, 20 2강 … 90 9강, A0 과제1, E0 시험/족보, Z0 용어사전.

## 3. 위키 문법 (renderer.js 가 지원)
| 문법 | 결과 |
|---|---|
| `== 제목 ==`, `=== 소제목 ===`, `==== 소소제목 ====` | h2/h3/h4 (자동 목차) |
| `'''굵게'''`, `''기울임''`, `` `code` `` | 인라인 |
| `* 항목` / `# 번호항목` | ul / ol (한 줄 = 한 항목, 중첩 없음) |
| `[[키]]`, `[[키|표시문구]]` | 위키 링크 (없는 키는 회색 stub 표시 → 반드시 있는 키만) |
| `[[img:L9-12.png|캡션|small/medium/large]]` | 슬라이드 캡처 (한 줄에 단독으로) |
| `[[sim:counter_race]]` | 시뮬레이터 삽입 (한 줄에 단독으로) |
| `[[anim:ctx_switch|캡션]]` | 움직이는 그림 삽입 (한 줄에 단독으로, 캡션 선택). §7 |
| `{info}…{/info}` `{warn}…{/warn}` `{tip}…{/tip}` `{joke}…{/joke}` | 참고/주의/팁/여담 박스 |
| `{analogy}…{/analogy}` | 🎭 비유 박스 (핵심 문서마다 1개 이상) |
| `{def}…{/def}` | 📖 정의 박스 (정의→용어 문제 대비, 슬라이드 원문 영어 정의 + 한국어) |
| `{quiz}…{/quiz}` | ❓ 예상문제 박스 |
| `{answer}…{/answer}` | 접힌 정답 (클릭해서 펼침) — quiz 바로 뒤에 |
| `{mini}…{/mini}` | ✏️ 바로 풀어보기 (절 끝 새끼문제, 바로 뒤에 `{answer}`). 2026-11-18 알고위키에서 이식 |
| `[* 각주]` | 나무위키식 각주. 본문엔 [N], 문서 끝 '각주' 목록. 안에 `[[링크]]` 가능, `[` 하나짜리 괄호는 중첩 불가 |
| `~~취소선~~` | 드립용 취소선 (문서당 0~5개) |
| `{exam}…{/exam}` | 🎯 출제 포인트 박스 (2025F 족보/퀴즈1에 실제로 나온 것) |
| 박스는 여러 줄 가능 (`{info}` 로 시작해 `{/info}` 로 끝나는 줄까지) | |
| `<pre class="c">` … `</pre>` | 코드 블록 (class: c / asm / ascii / sh / txt). ascii 는 밝은 배경 (ASCII 그림용) |
| ↑ 중 `txt` / `ascii` 블록 안에서만 | `'''굵게'''` 와 `[[키]]` / `[[키\|표시]]` 가 추가로 처리된다. `c` / `asm` / `sh` / 클래스 없는 `<pre>` 는 완전히 raw |
| `{|` / `! 헤더 || 헤더` / `|-` / `| 셀 || 셀` / `|}` | 표 |
| `$…$` | KaTeX 인라인 수식 (드물게) |
| `----` | 수평선 |

주의: 코드 블록 안에서는 문법 처리 안 함. 표 셀 안에서는 인라인 문법만.

## 4. 문서 작성 규칙
1. **한국어 산문 + 영어 기술용어 그대로** ("context switch가 일어나면", "trapframe에 저장"). 교수가 영어로 쓴 용어를 번역하지 말 것.
2. 나무위키 톤: 개요 → 본문(슬라이드 순서) → 관련 문서. 잡담/여담 허용, 그러나 사실은 슬라이드·OSTEP 기준으로 정확히.
3. **슬라이드에 코드가 있으면 코드 블록으로 재현**하고, 그 코드가 무엇을 하는지 줄 번호로 설명. 동작이 단계적이면 `[[sim:]]` 을 바로 아래에 둔다.
4. **모든 변수/레지스터/구조체 필드는 첫 등장 시 [[링크]]**: 예 `[[trapframe]]`, `[[epc|p->trapframe->epc]]`, `[[a0]]`, `[[vruntime]]`, `[[lag]]`.
5. 문서마다 최소 `{analogy}` 1개, 시각자료([[img:]] 또는 [[sim:]] 또는 [[anim:]] 또는 ascii 그림) 1개 이상. 핵심 문서는 '''실제 슬라이드 캡처 3장 이상''' + 움직이는 그림 1개. 용어 문서도 관련 슬라이드에 그림·표·코드가 있으면 캡처 1장을 넣는다 (2026-09-25 요청: "실제 이미지, 움직이는 그림").
6. 캡처 고르는 기준: 그림/표/코드가 있는 슬라이드. 글자만 있는 슬라이드는 캡처 대신 본문으로.
7. 각 강의 문서 끝에 `== 시험 대비 핵심 요약 ==` 번호 목록, `== 관련 문서 ==` 링크 목록.
8. 용어 사전 문서(Z0_*)는 짧아도 됨 (정의 박스 + 어디서 쓰이는지 + 관련 링크 2~3개). 그러나 stub 이 아니라 실제 내용.
9. 이미 있는 해설본(`../정리본/*_해설.md`)의 "🎙 실제 수업 기록", 예상 문제, ⭐ 표시를 재활용할 것 — 교수가 강조한 문장은 `{exam}` 박스로.
10. 퀴즈1(2026-09-23 실제 시험, `../문제풀이/퀴즈1/quiz1_text.md`)과 2025F 중간고사(`../족보/`)에 나온 형식·주제는 `{exam}` 박스로 해당 문서에 반드시 반영.

### 기말(13강~) 문서 규칙 (2026-11-09 사용자 피드백, §4 보다 우선)
슬라이드 순서로 쓴다: 머리말 1~2문장 → `== p.N~M 내용 ==` 절(원문 정의 → 설명 → 그림 → 계산 → anim/sim) → 문제 → 요약 → 관련 문서. 설명보다 sim·anim·비유를 먼저 두지 않는다. 짧은 평서문, 문장 잇는 "—" 금지, 굵게는 처음 정의하는 용어와 최종 답에만, 이모지 금지, 비유는 도움이 될 때만 설명 뒤 2문장 이내. 계산은 한 줄 한 연산으로 쓰고 검산 줄·요약 표 중복은 넣지 않는다. 시뮬레이터는 단계당 계산 하나(desc 60자 이내), 변수값 18자 이내, 소개 문단·합계 요약 없음.

## 5. 정식 문서 키 목록 (링크는 이 키로만)
### 안내
main(대문) · 읽는 순서 · 자주 틀리는 함정 모음 · 퀴즈1 복기 · 1단계 오답 노트 · 2025F 중간고사 족보 · 2026F 중간고사(`EA_`, 실제 시험 복기, 이미지 `_slides/SOL26-*.jpg` = 풀이 슬라이드 사진) · 시험 정보
### 1강 Intro / 2강 What is OS
운영체제란 · 가상화 · 동시성 · 영속성 · 커널 · 시스템 콜 · 유저 모드와 커널 모드 · OS 설계 목표 · OS 역사
### 3강 From Program to Process
프로세스 · 프로세스 상태 · 프로세스 API · struct proc · PCB · fork · exec · wait · 프로그램 로딩 · 주소 공간 · 시스템 콜 추가 절차 · 프로세스 목록
### 4강 Limited Direct Execution
제한적 직접 실행 · 트랩 · 트랩 테이블 · trapframe · epc · sepc · return-from-trap · usertrap · usertrapret · 타이머 인터럽트 · 컨텍스트 스위치 · 커널 스택 · 협력적 방식 · 비협력적 방식 · 스케줄러 · 인터럽트 · sret
### 5강 Process Scheduling
스케줄링 · 스케줄링 지표 · turnaround time · response time · FIFO · SJF · STCF · Round Robin · time slice · MLFQ · convoy effect · 선점 · I/O와 스케줄링 · fairness
### 6강 Proportional Share
비례 지분 스케줄링 · Lottery 스케줄링 · tickets · Stride 스케줄링 · pass · stride · CFS · vruntime · nice · weight · sched_latency · min_granularity · EEVDF · lag · virtual deadline · 레드블랙 트리
### 7강 Multi-CPU Scheduling
멀티프로세서 스케줄링 · 캐시 일관성 · cache affinity · SQMS · MQMS · work stealing · 로드 밸런싱 · Amdahl의 법칙 · 멀티코어
### 8강 Concurrency
스레드 · TCB · 스레드 스택 · pthread_create · pthread_join · TLS · 스레드와 프로세스 비교 · race condition · critical section · mutual exclusion · atomic · counter 예제 · 스레드 컨텍스트 스위치
### 9강 Lock
락 그림 요약 · 락 · 락 평가 기준 · flag 락 · 인터럽트 비활성화 · test-and-set · spin lock · compare-and-swap · load-linked store-conditional · fetch-and-add · ticket lock · yield 락 · queue 락 · park와 unpark · setpark · futex · two-phase lock · guard · priority inversion
### 10강 Condition Variable / 11강 Semaphore (+ OSTEP 29장 락 기반 자료구조) — 파일 접두어 `9Z0_`~`9ZH_` (9강 뒤·과제 앞에 정렬되도록). 슬라이드 `10-CondVar_Semaphore.pdf` 64쪽 = `_slides/L10-{pp}.png`(9/28 수업 p.1~29). `11-Semaphore.pdf` 42쪽 = `_slides/L11-{pp}.png`(9/30 수업 전부; 10강 p.30~62를 떼어 낸 덱 + 새 페이지 p.6~7, p.9~13. 10강 p.N = 11강 p.N−22 (N≥36), p.31~34→2~5, p.35→8). 세마포어·rwlock·dining philosophers·데드락 문서는 11강 번호를 쓴다
조건 변수 · wait와 signal · Mesa semantics · spurious wakeup · producer-consumer · bounded buffer · covering condition · broadcast · done flag 예제 · 락 기반 자료구조 · sloppy counter · concurrent linked list · concurrent queue · concurrent hash table · 세마포어 · reader-writer lock · 데드락 · dining philosophers
### 12강 Deadlock — 파일 접두어 `9ZG_`(허브)·`9ZI_`~`9ZP_`. 슬라이드 `12-Deadlock.pdf` 54쪽 = `_slides/L12-{pp}.png`(2026-10-07 수업; p.2~8 dining philosophers 복습, p.9~29 데드락, p.30~52 8~11강 Summary). 녹음은 p.15부터
데드락 4조건 · lock ordering · hold and wait 방지 · trylock · livelock · lock-free · 데드락 avoidance · 데드락 detection
### 기말고사 · 13강 Virtual Memory — 파일 접두어 `B0_`(기말 허브)·`B1_`~`BD_`. 슬라이드 `../../기말고사/강의자료/13-Virtual_Memory.pdf` 57쪽 = `_slides/L13-{pp}.png`, 텍스트 `_text/13-Virtual_Memory.txt` (표지 "12. Virtual Memory" — 파일명 기준 13강). 녹음 아직 없음 (2026-10-19)
기말고사 · 가상 메모리 · 메모리 계층 · SRAM과 DRAM · locality · 메모리 가상화 · 가상 주소 공간 · 주소 변환 · VM 설계 목표 · 주소 변환 시점 · MMU · base and bounds · free list · 동적 재배치의 한계
### 과제2 — 파일 접두어 `BZ0_`(허브)~`BZB_`. 원본 `../../기말고사/문제풀이/과제2_xv6_lock/Assignment 2.pdf` 14쪽 (글자뿐, 캡처 없음 → ascii·sim·anim 으로). 원본 xv6 소스 `lock` 브랜치 66ff622. '''마감 2026-10-25 전에는 kalloc.c/bio.c 완성 코드 금지''' (공개 위키 + 본인 구현) — 의사코드·자료구조 스케치·원본 코드만. 허브의 `실제 제출 구현` 절은 제출 뒤에 채운다
과제2 xv6 lock · lock contention · kalloc · per-CPU free list · buffer cache · bcache 해시 버킷 · 과제2 퀴즈 대비 · cpuid · refcnt · sleeplock · steal · NBUF
### 14강 Segmentation — 파일 접두어 `BE_`~`BQ_`. 슬라이드 `../../기말고사/강의자료/14-Segmentation.pdf` 41쪽 = `_slides/L14-{pp}.png`, 텍스트 `_text/14-Segmentation.txt`. 녹음 없음(결석, 2026-10-26)
세그멘테이션 · 세그먼트 주소 변환 · 스택 세그먼트 · 코드 공유와 protection bit · segmentation fault · internal fragmentation · external fragmentation · compaction · free-space management · splitting과 coalescing · 할당 헤더 · embedded free list · 할당 전략
### 15강 Paging — 파일 접두어 `BR0_`~`BRA_`. 슬라이드 `../../기말고사/강의자료/15-Paging.pdf` 53쪽 = `_slides/L15-{pp}.png`, 텍스트 `_text/15-Paging.txt`. 녹음 없음 (2026-10-26)
페이징 · VPN과 offset · 페이지 테이블 · PTE 플래그 · copy-on-write · 페이징의 문제 · TLB · TLB hit와 miss · TLB miss 처리 · PTBR · ASID와 TLB flush
### 16강 Advanced Page Table — 파일 접두어 `BS0_`(허브)~`BSB_`. 슬라이드 `../../기말고사/강의자료/16-AdvPageTable.pdf` 50쪽 = `_slides/L16-{pp}.png`, 텍스트 `_text/16-AdvPageTable.txt`. 녹음 = 교수 배포 영상 `16-AdvPageTable.mp4` 67분(전사 `기말고사/녹음본/16-AdvPageTable.txt`, 2026-11-02). 슬라이드 p.29 주소 표기 오류(그림·영상의 766307601 = 0x2DACED11 이 맞음)
고급 페이지 테이블 · hybrid approach · multi-level page table · page directory · PDBR · 다단계 주소 변환 계산 · 3단계 page table · inverted page table · hash collision · huge page · transparent huge page · Sv39 PTE
### 18강 I/O Devices and HDD — 파일 접두어 `BU0_`(허브)~`BUH_`. 슬라이드 `../../기말고사/강의자료/18-IO_Devices_and_HDD.pdf` 53쪽 = `_slides/L18-{pp}.png`, 텍스트 `_text/18-IO_Devices_and_HDD.txt`. 수업 전 작성(2026-11-11). 슬라이드 오류: p.37 SCAN 208(그림대로면 236, 208 은 LOOK), p.48 RAID 4 중간식은 n=2 값. p.42 "Don't memorize" 범위 미확인
I/O 장치 · I/O 시스템 구조 · canonical device · polling과 interrupt · PIO와 DMA · memory-mapped I/O · HDD 구조 · 디스크 접근 시간 · logical block · 디스크 스케줄링 · FCFS · SSTF · SCAN · C-SCAN · RAID · RAID 0과 RAID 1 · RAID 4와 parity · RAID 5와 RAID 6
### 19강 File and Directory — 파일 접두어 `BV0_`(허브)~`BVB_`. 슬라이드 `../../기말고사/강의자료/19-File_and_Directory.pdf` 42쪽 = `_slides/L19-{pp}.png`, 텍스트 `_text/19-File_and_Directory.txt` (OSTEP 39장). 수업 전 작성(2026-11-18). 슬라이드 오류: p.13 ls -l 줄에 공백·link count 칸 없음, p.15·p.24 O_CREAT 에 mode 없음, p.20 `open(file descriptor, flags)`(첫 인자는 경로), p.21 "exiting", p.26 `Uid: (30686/ root)`, p.29 "outthe"·"next direct", p.38 symlink 블록 `/dirA/name1`
파일과 디렉터리 · inode · 디렉터리 · 경로와 working directory · Unix 파일 · 권한 비트 · file descriptor · 파일 offset과 lseek · rename과 atomic update · 디렉터리 API · hard link · symbolic link
### 20강 File System Implementation — 파일 접두어 `BW0_`(허브 `파일 시스템 구현`)~`BW8_`. 슬라이드 `../../기말고사/강의자료/20-File_System_Implementation.pdf` 27쪽 = `_slides/L20-{pp}.png`(PyMuPDF 90 dpi), 텍스트 `_text/20-File_System_Implementation.pages.txt` (OSTEP 40장). 11/23 수업 녹음 반영(p.1~25 전부). 키: 파일 시스템 구현 · vsfs 디스크 배치 · inode 주소 계산 · ext2 inode · multi-level index · 디렉터리 구성 · bitmap과 free space · 파일 접근 경로 · caching과 buffering. 슬라이드 메모: p.22 write 5단계 목록은 inode→data 순서지만 p.23 표와 교수 설명은 data→inode(마지막, consistency), p.14·p.15 의 블록 72 는 서로 다른 예제, p.18 에 reclen 칸 없음

### 21강 Fast File System — 파일 접두어 `BX0_`(허브 `Fast File System`)~`BX5_`. 슬라이드 `../../기말고사/강의자료/21-Fast_File_System.pdf` 25쪽 = `_slides/L21-{pp}.png`, 텍스트 `_text/21-Fast_File_System.pages.txt` (OSTEP 41장). 수업 전 작성(2026-11-23). 키: Fast File System · cylinder group · FFS 배치 정책 · large-file exception · extent · preallocation과 delayed allocation. 슬라이드 오류: p.4 "because they are contiguous" → not contiguous, p.9 예(/a/b …)와 p.10 그림(/a/c, /a/d, /a/e)이 다름

### 22강 FSCK and Journaling — 파일 접두어 `C0_`(허브 `FSCK와 Journaling`)~`C7_`. 슬라이드 `../../기말고사/강의자료/22-FSCK-and_Journaling.pdf` 37쪽 = `_slides/L22-{pp}.png` (OSTEP 42장). 녹음 11/25(p.1~12)·11/30(p.13~37) 반영. 키: FSCK와 Journaling · crash consistency · crash 시나리오 · fsck · data journaling · journal commit과 recovery · circular log · ext3 journaling mode. 11/30 23:06 교수가 "checkpointing" 을 commit 처럼 말함 → 슬라이드 정의를 따른다

### 23강 Log-structured File Systems — 파일 접두어 `D0_`(허브 `Log-structured File System`)~`D8_`. 슬라이드 `../../기말고사/강의자료/23-LFS.pdf` 25쪽 = `_slides/L23-{pp}.png`(PyMuPDF 90 dpi), 텍스트 `study/2학기/_tools/duo_scratch/os23.txt` (OSTEP 43장). 녹음 11/30(38:15~71:07, p.2~21) 반영, p.21~23 crash recovery 는 12/2 수업 예정(슬라이드 기준). 키: Log-structured File System · segment와 write buffering · segment 크기 계산 · inode map · checkpoint region · LFS 읽기 경로 · LFS garbage collection · segment summary와 liveness · LFS crash recovery. 슬라이드 메모: p.6 I[j](A4)·I[k](A6) 주소 표시 없음, p.8 "R_effecitve", p.9 "Inode Bmap" = inode bitmap(imap 아님), p.16 "singe"·새 inode 주소·imap 없음, p.19 "memory memory", p.21 "Checkpoint (CP)" = CR, p.22·p.23 CR2 점선이 가리키는 segment 가 다름

### 과제2 퀴즈 문제 세트 (2026-10-28) — 접두어 `BZC_`~`BZE_`. 주간문제집 `과제2_퀴즈대비/units/u1~u3.html` 을 변환(문제 {quiz} + 접힌 {answer}). 원본 문제집을 고치면 여기도 같이 고칠 것
과제2 문제 ① kalloc · 과제2 문제 ② bcache · 과제2 퀴즈 모의
### 과제3 — 파일 접두어 `BY0_`(허브)~`BY9_`. 원본 `../../기말고사/문제풀이/과제3_xv6_cow/Assignment 3.pdf` (글자뿐 → ascii·sim·anim, 15·16·17강 캡처 재사용). 원본 xv6 소스 `cow` 브랜치 6e2198b (Mac `~/os/xv6-cow`, 읽기 전용). 마감 2026-12-01. '''완성 코드 금지''' (uvmcopy/usertrap/kalloc/copyout/uvmalloc 본문). 원본 코드 인용·한국어 의사코드만. 2025 풀이(`참고_2025/2025풀이_분석.md`)는 버그 설명만, 코드 옮기기 금지. 2026-11-18 작성. 이때 렌더러에 각주 `[* ]`·취소선·`{mini}` 박스를 이식(알고위키 dba4249, `_위키_문체지침.md` §6)
과제3 xv6 cow · COW fork · reference count · RSW 비트 · copyout과 COW · superpage · COW와 superpage · scause · 과제3 함정과 디버깅 · 과제3 퀴즈 대비
### 과제1
과제1 xv6 alarm · sigalarm · sigreturn · alarm_interval · alarm_handler · alarm_elapsed · alarm_saved · alarm_active · 재진입 금지 · a0 복원 · alarmtest · xv6 시스템 콜 경로 · which_dev · yield · usys.pl · myproc
### 기타 용어
레지스터 · 프로그램 카운터 · 스택 포인터 · ISA와 마이크로아키텍처 · a0 · 인터럽트 핸들러 · 커널 모드 · 특권 명령 · 힙 · 스택 · xv6 · OSTEP · RISC-V

## 6. 시뮬레이터 (src/sims/*.js)
### 이름 (문서에서 `[[sim:이름]]`)
| 이름 | 내용 | 문서 |
|---|---|---|
| counter_race | 두 스레드 counter++ (mov/add/mov) 인터리빙, 옵션: 인터럽트 없음 / load 직후 인터럽트 | counter 예제, race condition |
| flag_lock | 9강 flag 락 — 두 스레드가 동시에 진입하는 인터리빙 | flag 락 |
| test_and_set | TAS spin lock 정상 동작, 옵션: 2/3 스레드 | test-and-set, spin lock |
| cas_llsc | CompareAndSwap / LL-SC 락 (옵션 전환) | compare-and-swap, load-linked store-conditional |
| ticket_lock | fetch-and-add ticket/turn, 3 스레드, 공정성 | ticket lock, fetch-and-add |
| queue_lock | park/unpark 큐 락, guard, setpark, wakeup/waiting race | queue 락, park와 unpark |
| alarm_trace | 퀴즈1 5번 프로그램 tick 단위 재현 (trapframe.epc/alarm_saved/alarm_active/count/sum/a0), 옵션: count==3 조건부 vs 무조건 sigalarm(0,0) | 과제1 xv6 alarm, alarmtest, 퀴즈1 복기 |
| syscall_trap | user → ecall/trap → usertrap → syscall → usertrapret → sret (mode, pc, sepc, trapframe, 커널 스택) | 제한적 직접 실행, 트랩, xv6 시스템 콜 경로 |
| context_switch | timer interrupt → A 레지스터 저장 → switch → B 복원 (두 프로세스 레지스터/커널 스택/PCB) | 컨텍스트 스위치, 타이머 인터럽트 |
| proc_states | Running/Ready/Blocked 상태 기계, 이벤트(I/O 요청, 완료, 스케줄, 디스케줄) 단계 | 프로세스 상태 |
| fork_exec | fork/exec/wait 예제(p1.c~p3.c) 출력 추적, PID·부모/자식 | fork, exec, wait |
| sched_gantt | FIFO/SJF/STCF/RR, 도착/실행시간 편집 가능, tick 단위 Gantt + turnaround/response 평균 | FIFO, SJF, STCF, Round Robin, 스케줄링 지표 |
| mlfq | 3-큐 MLFQ, 규칙 1~5, allotment, priority boost, 옵션: I/O 잡 포함 | MLFQ |
| stride_lottery | Stride pass/stride 표 단계, Lottery(시드 고정) 비교 | Stride 스케줄링, Lottery 스케줄링 |
| cfs_eevdf | CFS vruntime(weight) 타임라인, EEVDF lag/VD 선택 과정 | CFS, EEVDF |
| thread_stack | 주소 공간 안 두 스레드 스택 + pthread_create 단계 | 스레드, 스레드 스택 |
| cv_join | OSTEP 30장 부모-자식 join: done flag + lock + cv. 옵션 bug = none / no_state(flag 없이 cv만 → 자식이 먼저 signal 하면 부모 영원히 잠듦) / no_lock(락 없이 → flag 검사와 wait 사이 race) | 조건 변수, done flag 예제, wait와 signal |
| producer_consumer | bounded buffer. 옵션 variant = if_1cv(소비자 2명 + if → 빈 버퍼 get, Mesa 버그) / while_1cv(while + cv 하나 → 셋 다 잠듦) / while_2cv(정답) , buffer = 1 / 3 | producer-consumer, bounded buffer, Mesa semantics, spurious wakeup |
| sloppy_counter | 29장 approximate counter: CPU별 local 카운터가 threshold S 마다 global 로 flush. 옵션 S = 1 / 5 / 1024 | 락 기반 자료구조, sloppy counter |
| deadlock_prevention | 12강 p.10/15/19/20/24: 옵션 variant = deadlock(반대 순서 → 둘 다 blocked, circular wait) / ordered(둘 다 L1→L2) / trylock(goto top 으로 진행) / livelock(같은 리듬 반복 → random delay 로 탈출) / atomic_increment(CAS 재시도, value 0→5→10) | 데드락, lock ordering, trylock, livelock, lock-free |
| cas_two_versions | 문제집 u8 ④-01 (g): 같은 CAS 스핀락을 ① 9강 CAS(옛 값, while == 1) ② 12강 CAS(1/0, while == 0) ③ 함정(12강 CAS + == 1 → T1·T2 동시 CS) 로 비교 | compare-and-swap |
| ticket_trace4 | 문제집 u8 ④-02: ticket=3·turn=2·H 보유에서 P·Q·R lock/unlock 7 이벤트 표, 옵션 ② H preempt 시 spin 낭비 | ticket lock |
| sem_trace | 11강 p.7/p.12/p.13 Thread Trace 표를 한 행씩: 옵션 trace = two_threads(binary semaphore, T1이 −1로 잠들고 wake) / join_case1(부모가 먼저 wait) / join_case2(자식이 먼저 post, 값 1로 기억) | 세마포어 |
| sem_producer_consumer | 10강 p.37~47 세마포어 producer/consumer 네 시도. 옵션 attempt = none(동기화 없음, V#0 덮어쓰기) / empty_full(empty=MAX·full=0, 6번째 put 에서 empty −1 로 잠듦) / mutex_outside(mutex 를 empty/full 바깥에 → consumer 가 mutex 쥔 채 잠듦 → deadlock, p.45) / final(정답, mutex 안쪽) | 세마포어, producer-consumer |
| lockfree_cas3 | 12강 p.23~24 AtomicIncrement 를 스레드 3개로 — 문제집 u11 ③-08 스케줄(value 10, +3/+4/+5, CAS 실패 3번·호출 6회) 한 단계씩, 타임라인 SVG. 옵션 sched = workbook / serial(끼어들기 없음, 비교) | lock-free |
| rwlock_trace | 11강 p.31~33 rwlock 을 reader/writer 코드 줄 단위로 실행(세마포어 값·대기 줄·방 안 SVG). 옵션 scenario = basic(R1·R2 동시 읽기 → W 대기 → 마지막 reader 가 깨움) / writer_first(첫 reader 가 lock 쥔 채 writelock 에서 잠듦, 둘째는 lock 에서) / starvation(R1·R2·R3 겹쳐 W 굶음) | reader-writer lock |
| dining_trace | 11강 p.37/p.39 dining philosophers 를 같은 최악의 순서로 줄 단위 실행(포크 세마포어 값·주인·기다림 화살표 원탁 SVG). 옵션 version = broken(전원 −1, deadlock) / fixed(P4 만 f0 먼저 → P3→P2→P1→P0→P4) | dining philosophers |
| p6_xyz | 2025F P6 / 문제집 u12 ④-11·12: x(empty)/y(full)/z(mutex) producer-consumer MAX=3 줄 단위, 버퍼·세마포어 SVG. 옵션 order = correct((−1,3,1)→(0,2,1)→(0,3,1)) / swapped((a)(b) 바꿔 데드락) | 2025F 중간고사 족보 |
| base_bounds_trace | 13강 p.44~49·p.54: x = x + 3 의 메모리 참조 5번(fetch 128/132/135, load·store 15KB)을 MMU 코드(VA < bounds → PA = VA + base)와 함께, 물리 메모리 막대 SVG. 옵션 scenario = normal(base 32KB → 32896, 47KB) / out_of_bounds(%ebx 20KB → exception) / context_switch(A 의 base/bounds 를 PCB 에 저장, B 48KB 로 같은 코드 → 63KB) | base and bounds, 가상 메모리 |
| kalloc_steal | 과제2 Problem 1: CPU 3개·페이지 몇 장으로 per-CPU kmem[i] kalloc/kfree 의사코드 줄 단위(freelist·lock 주인·#test-and-set, 리스트/자물쇠/steal 화살표 SVG). 옵션 scenario = normal(freerange→CPU1 steal→CPU2 kfree→동시 kalloc contention 0) / deadlock(내 lock 쥔 채 steal → CPU0↔CPU1 circular wait) / ordered(min→max 순서, 풀림) / cpuid_race(인터럽트 켠 채 cpuid() → 틀린 리스트 수정·panic: release → push_off/pop_off) | per-CPU free list |
| kalloc_batch | 과제2 문제 ① kalloc ④-02: ④-01 코드(STEAL=2, 빈칸 정답)를 사건 ①~⑥(CPU0: A→E 시작) 동안 줄 단위 실행. head·tail·tail->next·i·n 변수, 세 리스트·lock 주인·손에 든 묶음·사건별 정답표 SVG(시뮬레이션 결과로 채움). 옵션 없음 | 과제2 문제 ① kalloc |
| bget_trace | 과제2 Problem 2: 버퍼 4개·버킷 3개(blockno%3, 실제 13) bget 설계 의사코드 줄 단위(버킷 체인·이동 중 버퍼·bcache.lock·사본 수 SVG). 옵션 scenario = hit(다른 버킷 동시, 같은 버킷 spin·refcnt 2·sleeplock 대기) / miss_move(bcache.lock 아래 재검색 + victim 이동) / same_bucket(같은 버킷 lock 두 번 → panic: acquire, 고친 판) / race_2025(재검색 없음 → block 사본 2개) / race_fixed(eviction lock + 재검색 → 사본 1개) | bcache 해시 버킷 |
| mid26_mlfq | 2026F 중간 P5: 시험지 MLFQ 규칙(slice 2/4/8, I/O 블록 시 우선순위 유지, 상위 도착 선점·head 재개)을 실제로 시뮬레이션해 A·B·C Gantt + 큐 상태 | 2026F 중간고사, MLFQ |
| mid26_trylock | 2026F 중간 P9: ticket lock try_lock. 옵션 variant = bad(실패한 B 가 ticket 을 올려 C 영원히 spin) / correct(CAS(&ticket, t, t+1), old == t → C 진입) / race(ticket=turn=4, A·B 동시 → A 1, B 0) | 2026F 중간고사, ticket lock, compare-and-swap |
| seg_translate | 14강 p.7~15: 14비트 VA → 위 2비트 세그먼트 + 12비트 offset → size 비교 → base 더하기(stack 은 offset − 4096). 옵션 set = slide(VA 100 → 32868, 4200 → 34920, 15KB → 27KB) / faults(heap 7KB segfault, 세그 10, code store protection fault, stack 경계 14KB / 14KB−1) | 세그멘테이션, 세그먼트 주소 변환 |
| fit_strategies | 14강 p.37~39: head → 10 → 30 → 20 에 요청. 옵션 strat = best/worst/first/next, req = slide(15) / seq(15, 8, 12, 10, 9 → best·next 는 9 에서 실패). Next Fit ptr = 지난번 떼어 간 노드 | 할당 전략, free-space management |
| page_translate | 15강 p.13~22: VA → VPN|offset → PTE → PFN×page+offset. 옵션 set = simple(p.14 64B AS 16B page, VA 21 → 117) / quiz(p.18, VA 0·3·9·13 → 20·23·5·9) / valid(p.22 2KB page, valid 0 fault · RE 에 store protection fault) | 페이징, VPN과 offset |
| tlb_trace | 15강 p.36: a[10] 순회 메모리 접근 수. 옵션 tlb = none(20) / tlb(13, hit 7/10) / ctx(a[5] 뒤 flush → 14) | TLB, TLB hit와 miss, ASID와 TLB flush |
| multilevel_walk | 16강 p.21~29: TLB miss 가정 multi-level walk(PDBR → PDE → … → PTE → PA, 메모리 접근 수). 옵션 set = two(16KB/64B 4|4|6: VA 5844 → 14740, PT 0 invalid, PD 8 invalid) / three(1GB/512B 7|7|7|9: 0x2DACED11 → 2115190033, 슬라이드 글자 0x2DACECBB → offset 187, L0 index 90 invalid). PDBR·중간 PDE 의 PFN 은 가정값 | 다단계 주소 변환 계산, 3단계 page table, multi-level page table |
| p7_fetchadd | 2025F P7 / ④-13·14: FetchAdd lock flag(보유자+시도자 표) 줄 단위, 옵션 variant = v7(0→1→2→3→2→1→0→1, T2 획득) / no_c((c) 빠져 flag 누적, 아무도 못 잡음) | 2025F 중간고사 족보 |
| page_replace | 17강 p.32~39·p.46: 참조열을 정책별로 한 칸씩. 옵션 policy = opt/fifo/random/lru/clock, set = slide(frame 3) / b3 / b4(Belady, FIFO 9 → 10) | 페이지 교체 정책, Optimal 교체, FIFO 교체, LRU, Clock 알고리즘 |
| disk_sched | 18강 p.34~39: head 53, queue 98 183 37 122 14 124 65 67 을 정책별로 한 칸씩(이동량 누적, 슬라이드식 궤적 SVG). 옵션 policy = fcfs(640)/sstf(236)/scan(아래로, 0 까지 236)/cscan(위로, 복귀 포함 382)/look(208 확인용), set = slide / prac(head 100: 498/248/284/388/248) | 디스크 스케줄링, FCFS, SSTF, SCAN, C-SCAN |
| io_timeline | 18강 p.10·11·13·14 CPU 사용 그림을 tick 단위로(CPU/DMA/Disk 행, CPU 낭비 tick 수). 옵션 mode = polling(낭비 5)/interrupt/pio(낭비 3)/dma | polling과 interrupt, PIO와 DMA |
| page_fault_trace | 17강 p.18~23·p.50: VP 3 fault → victim VP 4 → swap in → PTE 갱신 → 재실행. 옵션 victim = clean/dirty | 스와핑, page fault |
| cow_fork_trace | 과제3 P1: 부모 page 4장(text A·data B·guard C·stack D) fork → COW 공유 → store fault(scause 15) → kalloc N·복사·PTE 갱신 → kfree, 부모·자식 PTE flag·frame refcount SVG. 커널 패널은 설계 의사코드. 옵션 scenario = basic(자식 쓰기 복사, 자식 exit, 부모 쓰기 rc 1 → W 만) / text_write(COW 없음 → kill) / fork_exec(복사 0) / copyout(read() → 원본 −1, 고친 판 복사) | COW fork, reference count, copyout과 COW |
| megapage_walk | 과제3 P2: VA 0x4053A8 Sv39 walk. 옵션 set = small(4 KB, L0 PTE 0x21fcf017 → 0x87f3c3a8, 접근 4) / mega(L1 leaf 0x21d80017 → 0x876053a8, 접근 3) / misaligned(PPN 0x87601 → page fault) / xv6_walk(원본 walk() 가 leaf PPN 을 table 로 → 0x87600028 의 데이터를 PTE 로). table 주소는 가정값 | superpage |
| link_count_trace | 19강 p.32~40: 명령 한 줄마다 디렉터리 엔트리(file/file2/file3 → inode #)와 inode Links·해제, symlink 의 경로 화살표 SVG. 옵션 scenario = hard(p.36, 1→2→2→3→2→1→0 해제) / symlink(p.37~40, Size 4, rm file 후 cat file2 dangling) / revive(hard+soft, rm file 후 file2 hello·file3 dangling → ln file2 file 로 file3 다시 hello) | hard link, symbolic link |
| fd_offset_trace | 19강 p.20~23: fd 표(0~5)와 offset, 파일 바이트 칸 + 빨간 offset 화살표 SVG. 옵션 scenario = strace_cat(p.20: open 3, read 6, write(1) 6, read 0, close) / lowest_fd(3,4,5 → close(4) → 4 → close(0) → 0) / lseek("0123456789": read 4·4·2·0, SEEK_SET 3, SEEK_CUR 5, read 2, SEEK_END −4 → 6, write AB → 012345AB89, END → 10, write Z → 크기 11) | file descriptor, 파일 offset과 lseek |
| inode_addr | 20강 p.9: inode 번호 → inodeRegion(× 256) → addr(+ 12288) → sector(÷ 512) → blk·slot, vsfs 블록 0~7 그림에 inode 칸·같은 sector 칸 강조. 옵션 set = slide(32 → 8192, 20 KB, 40) / i0 / i17(16640, sector 32) / i79 | inode 주소 계산 |
| fs_access_path | 20강 p.21·p.23: 캐시 빈 상태 디스크 I/O 를 한 칸씩, 슬라이드식 10열 표 SVG + 호출별·누적 I/O. 옵션 op = read(open 5 + read 3×3 = 14) / create(create 10 + write 5×3 = 25) | 파일 접근 경로 |
| crash_scenario | 22강 p.4~11·p.16: I[v2]·B[v2]·Db 중 도착한 쓰기를 골라 crash 뒤 상태·판정(1a~2c), fsck(inode 를 믿는다) 결과 | crash 시나리오, fsck |
| journal_trace | 22강 p.23~34: TxB → I·B·Db → TxE → checkpoint → free 를 블록 단위로, crash 지점(none/mid_write/before_commit/after_commit/mid_ckpt/before_free)·쓰기 방식(two_step/unsafe) 별 recovery | data journaling, journal commit과 recovery |
| lfs_write_trace | 23강 p.6·p.11~12·p.14·p.16: write buffer 에 블록이 쌓였다가 segment 로 A0~ 에 한 번에, imap 조각, CR 갱신, 옛 판 garbage. 옵션 scenario = p6(D[j,0..3] A0~A3, I[j] A4, D[k,0] A5, I[k] A6, imap A7) / p12(D A0, I[k] A1, imap A2, CR→A2) / p14(D[k] A0, I[k] A1, D[dir] (foo,k) A2, I[dir] A3, imap A4) / p16_over(D0·I[k]·imap 을 A4~A6 에, A0~A2 garbage) / p16_app(D1 A4, I[k] A0/A4, A1·A2 garbage). A4·A6 등 슬라이드에 없는 주소는 "다음 칸" | Log-structured File System |
| lfs_liveness | 23강 p.18~19: SS[A] = (N,T) → imap[N] → inode.blk[T] → == A 면 live. 옵션 scenario = p18(A0 live) / append(p.16 덧붙인 뒤 A0 live) / overwrite(덮어쓴 뒤 A0 dead, blk[0]=A4) / p6(D[j,2] = A2 live) | segment summary와 liveness |

### 엔진 API (`src/sims/_engine.js`, 모든 sim 파일이 따를 것)
```js
window.SIMS = window.SIMS || {};
SIMS["counter_race"] = {
  title: "counter++ 경쟁 상태",
  desc: "한 줄 설명 (무엇을 보여주는지)",
  options: [ { key:"interrupt", label:"인터럽트 시점", values:[{value:"none",label:"없음"},{value:"after_load",label:"load 직후"}] } ],
  build(opts) {           // opts = {interrupt:"after_load"} (기본값 = 각 option 의 첫 value)
    return {
      panels: [ { id:"T1", title:"Thread 1", lang:"asm", lines:["mov 0x8049a1c, %eax","add $0x1, %eax","mov %eax, 0x8049a1c"] }, ... ],
      vars:   [ { name:"counter", group:"메모리" }, { name:"T1.eax", group:"Thread 1" }, ... ],   // 표시 순서
      steps:  [
        { desc:"설명 (인라인 위키문법 가능: '''굵게''', [[링크]])",
          pc: { T1: 1, T2: null },        // 패널별 현재 줄 (1-based, null=대기)
          vars: { counter:50, "T1.eax":"?", ... },   // 전체 스냅샷 (엔진이 이전 step 과 diff 해서 바뀐 값 강조)
          status: { T1:"running", T2:"ready" },     // 선택. 패널 헤더에 배지
          note: "warn 텍스트 (선택, 빨간 박스)",
          svg: "<svg …>" 또는 function(step, i) → string (선택. 커스텀 그림: Gantt, 스택, 상태기계 등)
        }, ...
      ]
    };
  }
};
```
엔진 동작 (`SimEngine.mount(containerEl, simName)`):
- 헤더(제목·설명) → 옵션 select 들(바꾸면 build 재실행, step 0) → 컨트롤(⏮ ◀ ▶ ⏭, ▶ 자동재생(속도), 슬라이더, "n / N") → 코드 패널 가로 나열(현재 줄 하이라이트, status 배지) → 변수표(그룹별, 바뀐 값 노란 배경 + 이전값 표시) → 설명 박스 → svg 영역.
- 모바일에서 세로 배치. 키보드 ← → 지원. 각 sim 은 순수 데이터 + build 만 갖는다 (DOM 접근 금지).
- 자동 테스트: `src/test_sims.js` (node) 가 모든 sims 를 로드해 각 옵션 조합으로 build() 를 실행, steps.length>0 이고 pc 가 존재하는 패널 줄 범위 안인지 검사.

## 7. 움직이는 그림 (src/anims/*.js, `[[anim:이름|캡션]]`)

시뮬레이터(§6)가 "변수를 한 단계씩 보는 디버거"라면, 움직이는 그림은 '''보고만 있어도 흐름이 들어오는 10초짜리 만화'''다.
문서에서는 보통 `{def}`/`{analogy}` 다음, `[[sim:]]` 앞에 둔다 — 먼저 그림으로 감을 잡고, 그다음 시뮬레이터로 값을 확인하는 순서.

### 파일 형식 (참조 구현: `src/anims/ctx_switch.js`)
```js
window.ANIMS = window.ANIMS || {};
ANIMS["ctx_switch"] = {                 // 이름 == 파일명(ctx_switch.js). 영문 소문자+밑줄
  title: "컨텍스트 스위치 — CPU 가 A 에서 B 로 넘어가는 10초",
  desc: "한 줄 설명. 인라인 위키 문법([[링크]], '''굵게''') 허용",
  duration: 10,                         // 초. 엔진이 0→duration 을 반복 재생
  build: function () { return '<svg viewBox="0 0 760 330" xmlns="http://www.w3.org/2000/svg">…</svg>'; }
};
```
- `build()` 는 '''순수 문자열'''만 돌려준다. DOM 접근 금지 (`node src/test_anims.js` 가 document 없이 실행한다).
- 시간축은 '''SMIL''' (`<animate>`, `<animateTransform>`, `<animateMotion>`, `<set>`) 로만 만든다. CSS animation·JS 타이머 금지 — 엔진이 `svg.setCurrentTime(t)` 로 시간을 직접 움직이므로 SMIL 만 스크러버/배속/정지에 반응한다.
- 모든 애니메이션 요소는 `begin + dur ≤ duration`. `repeatCount="indefinite"` 를 쓰려면 `dur` 을 반드시 지정. `fill="freeze"` 로 마지막 상태를 유지.
- "t초~t'초에만 보이기"는 `opacity` 를 `values="0;0;1;1;0;0" keyTimes="0;a;a+0.02;b;b+0.02;1" dur="D s"` 로 (ctx_switch.js 의 `show()` 헬퍼 참고). keyTimes 는 0 에서 시작해 1 로 끝나고 단조증가.
- `viewBox="0 0 760 H"` (H 는 260~380). `<svg>` 에 고정 `width`/`height` 쓰지 말 것 — CSS 가 100% 폭으로 맞춘다.
- 텍스트 안의 `<`, `>`, `&` 는 `&lt;` `&gt;` `&amp;` 로. (`p->context` → `p-&gt;context`)
- `<marker id>` 등 id 는 anim 이름을 접두어로 (`cs_arrow`) — 한 문서에 그림이 여럿 실린다.
- 크기 60KB 이하. 글자 크기 11~15px, 한국어 산문 + 영어 용어 (§4-1 그대로).
- 색: Process/Thread A `#1d65b3`(연한 `#dbe8f7`), B `#2e9e4f`(`#dff3e4`), C `#e09a40`(`#fdeec2`), CPU/커널 `#3b2f4a`(`#efe9f6`), 하드웨어/경고 `#d6465f`, 보조 글씨 `#777`. 상태 배지: running `#cdefd2/#1d6b2a`, ready `#fdeec2/#8a6000`, blocked `#dcdcf2/#3c3c88`, spinning `#ffd9d9/#a52f2f`.
- 구성 규칙: 맨 위 한 줄 '''단계 자막'''(지금 무슨 일이 일어나는지, 시간대별로 바뀜) → 가운데 그림 → 맨 아래 한 줄 '''요점'''. 자막 문장은 문서 본문의 표현과 일치시킬 것 (시험 답안에 그대로 쓸 수 있게).
- 시간 설계: 첫 1~2초는 초기 상태를 보여주고, 각 단계 1.5초 내외, 마지막 1.5초는 결과 상태 유지. 8~14초.

### 검증 (작성자가 반드시)
```sh
node src/test_anims.js                  # 계약 검사 (태그 균형, viewBox, SMIL 유무, begin+dur ≤ duration, 이스케이프)
python3 build.py                        # index.html 재생성 + 문서에서 안 쓰는 anim 경고
./shot.sh <이름> <초> [출력.png]         # headless Chrome 으로 t초에 멈춘 화면 캡처 → Read 로 열어 눈으로 확인
```
캡처는 최소 3개 시각(초반·중반·끝)에서 찍어 '''글자 겹침·잘림·화살표 방향·색 대비'''를 확인하고 고친 뒤에 끝낸다.
문서에 넣을 때는 `[[anim:이름|캡션]]` 한 줄, 캡션에는 "무엇을 보고 나서 무엇을 하라"를 쓴다.

### 목록 (이름 → 문서)
| 이름 | 내용 | 문서 |
|---|---|---|
| ctx_switch | 타이머 인터럽트 → HW 유저 상태 저장 → switch() PCB 저장/복원 → B 실행 | 컨텍스트 스위치 |
| cache_affinity | CPU0 캐시 warm-up(Miss→Hit) → SQMS 가 A 를 CPU1 로 → cold cache Miss·메모리 왕복 → affinity 로 CPU0 고정 시 Hit | cache affinity, 멀티프로세서 스케줄링 |
| work_stealing | MQMS Q0={A,B,C,D}, Q1={E} → E 종료, CPU1 idle(4:0 load imbalance) → source 가 target peek → D, C steal → 2:2 균형 | work stealing, MQMS |
| thread_addr_space | 한 주소 공간(code·data·heap) + pthread_create 로 Stack (2)·TCB(T2) 생성 → 두 PC 가 같은 코드 위를 이동 → 둘 다 힙의 s->n 수정 | 스레드, 스레드 스택 |
| counter_race | p.40 표 그대로: counter=50, T1 mov/add → interrupt(TCB 저장) → T2 mov/add/mov(51) → T1 복원·store 51 → 기대 52, 결과 51 | race condition, counter 예제 |
| thread_ctx_switch | 프로세스 전환 vs 스레드 전환 나란히: ① 레지스터 저장 ② 복원은 같고 ③ 페이지 테이블 교체·TLB flush 는 프로세스만 | 스레드 컨텍스트 스위치, 스레드와 프로세스 비교 |
| sched_fifo_sjf_stcf | A=100@0, B=C=10@10 을 FIFO/SJF/STCF 세 줄 Gantt 로 실시간 채움(now 커서) → t=10 STCF 만 선점 → 평균 turnaround 103.33 / 103.33 / 50 | 스케줄링, STCF |
| round_robin | A·B·C 각 5초 동시 도착: RR(slice 1) vs SJF(= slice 5) 두 줄, CPU 칩이 A→B→C 회전, ▲첫 실행/▼완료 → response 1 vs 5, turnaround 14 vs 10 | Round Robin, time slice |
| mlfq_boost | Q2→Q0 3큐(slice 10ms): CPU-bound A 가 allotment 소진마다 강등(Rule 4), 1ms 쓰고 I/O 하는 B 는 Q2 유지, 주기 S 후 Rule 5 boost 로 모두 Q2 | MLFQ |
| lottery_wheel | 티켓 100장(A 0~74, B 75~99)에 슬라이드 p.12 난수 15개 그대로 추첨 → 실행 기록 + 누적 비율 막대(목표 75%) → A 11 : B 4 | Lottery 스케줄링, tickets |
| stride_pass | tickets 100/50/250 → stride 100/200/40, pass 막대가 최소 선택마다 stride 만큼 자람 (A B C C C A C C) → 모두 200, C5:A2:B1 | Stride 스케줄링, pass |
| cfs_vruntime | nice −5/0/+5 (weight 3121/1024/335), slice = 48ms×w/Σw (C 는 min_granularity 6ms), vruntime 이 1024/w 속도로 자라고 최소가 실행 + 실제 시간 Gantt | CFS, vruntime |
| syscall_trap | read 스텁: li a7 → ecall(HW: sepc=ecall 주소, mode=kernel, pc=uservec) → trapframe 저장·커널 스택 → usertrap epc=sepc, +4 → syscall a0=10 → usertrapret w_sepc(epc) → sret 로 ret 부터 user 재개 (sim:syscall_trap 과 별개) | 트랩, 제한적 직접 실행 |
| proc_lifecycle | Running/Ready/Blocked 세 원 위 토큰 A·B: 둘 다 Ready → A Scheduled → 타이머로 Descheduled → B Scheduled → B I/O: initiate(Blocked) → A 가 CPU 채움 → B I/O: done → Ready (Running 직행 ✗) | 프로세스 상태 |
| fork_exec_wait | p3.c: 부모 PID 29383 fork → 자식 29384(주소 공간 복사, rc=0 / rc=29384) → 부모 wait(blocked) → 자식 execvp("wc") 로 주소 공간 교체(PID 그대로) → exit·ZOMBIE → 부모 깨어나 rc_wait=29384 | 프로세스 API, fork |
| program_load | 디스크 ELF(code·static data) → ① 주소 공간 할당 → ② code·data 로드 → ③ stack(argc/argv, 아래로) → ④ heap(위로) → ⑤ fd 0·1·2 → ⑥ PC←main(), 생성 중→Ready→Running | 프로그램 로딩, 프로세스 |
| spin_lock_tas | lock->flag 칸: T1 TestAndSet 반환 0 → flag=1 획득·CS 진입, T2 는 반환 1(1→1 무해)로 spinning·낭비 tick 증가, T1 unlock(flag=0) → T2 의 다음 TAS 반환 0 → 획득 | spin lock, test-and-set |
| ticket_turn | ticket/turn 카운터 + T1·T2·T3: FetchAndAdd(&ticket) 로 myturn 0·1·2, turn==myturn 만 진입, unlock 이 FetchAndAdd(&turn) → T1→T2→T3 FIFO | ticket lock |
| park_unpark | T1 락 보유 중 T2: guard TAS → queue_add(gettid) → setpark() → guard=0 → park()(Blocked, CPU 0) → T1 unlock: guard → unpark(queue_remove) · flag 1 유지(hand-off) → guard=0 → T2 진입 | queue 락, park와 unpark |
| futex_lock | p.40 코드(1~13·22~26줄) 줄 하이라이트 + mutex 워드 [bit31 lock][대기자 수] hex·signed: T1 bit_test_set 0 → 획득(fast path) → T2 1 → increment(0x80000001) → v 음수 → futex_wait Checked·Queued → T1 atomic_add_zero → 1 ≠ 0 → futex_wake → T2 bit_test_set 0 · decrement → 0x80000000 | futex, two-phase lock, 락 |
| alarm_tick | sigalarm(3, handler): which_dev==2 tick 마다 alarm_elapsed 1·2·3 → alarm_saved=*trapframe → alarm_active=1, elapsed=0, epc=handler → sret 로 handler → handler 중 tick 안 셈 → sigreturn: *trapframe=alarm_saved, active=0, a0 반환(42) → 0x1234 재개 | 과제1 xv6 alarm, sigalarm |
| cv_wait_signal | wait() 가 락을 놓고 잠들었다가 signal 로 깨어나 락을 다시 잡고 돌아오는 10초 — Mesa 라 깨어난 뒤 조건 재검사(while) | 조건 변수, wait와 signal, Mesa semantics |
| bounded_buffer | 생산자 2·소비자 2, 버퍼 3칸: fill/use 포인터, count, empty/fill 두 cv 에서 자고 깨는 흐름 | producer-consumer, bounded buffer |
| deadlock_cycle | 12강 p.10~16: T0·T1 이 L1·L2 를 반대 순서로 잡아 Holds/Wanted-by 화살표가 붉은 고리(circular wait) → lock ordering 으로 둘 다 L1→L2 → 고리 없음 | 데드락, lock ordering |
| lock_door | 락 그림 요약 ①: 화장실 문 팻말(flag) — T1이 '비었네'를 본 뒤 interrupt로 멈춤 → T2가 팻말 걸고 들어감 → T1도 들어감 → 둘이 동시에. 글 거의 없음 | 락 그림 요약 |
| cas_two_answers | 락 그림 요약 ②: 9강 CAS(원래 값)·12강 CAS(성공 여부)가 성공/실패 때 내는 숫자 비교 → while 에는 실패 숫자(==1 / ==0) | 락 그림 요약 |
| ticket_bank | 락 그림 요약 ③: 은행 번호표 — 발급기(ticket)·전광판(turn)·창구(락)로 문제집 ④-02 이벤트 7개 | 락 그림 요약 |
| dining_philosophers | 다섯 철학자·포크 5개 원탁: ① 모두 왼쪽 포크 sem_wait → 오른쪽 대기 → 붉은 고리(circular wait → deadlock) ② p.61 해법: P4 만 right→left → P4 가 포크 0개로 대기 → f4 가 남아 P3 → P2 → P1 순으로 먹음 | dining philosophers, 데드락 |
| mmu_base_bounds | 13강 p.48~49 배치: Address Space · MMU(bounds 16KB '<', base 32KB '+') · Physical Memory. VA 128 → 32896, VA 15KB → 47KB, (변형) VA 20KB → no → Raise exception | base and bounds, MMU, 가상 메모리 |
| addr_bind_time | 13강 p.31~36 세 줄: ① compile time(VA=PA, P2 로딩 ✗) ② load time(+0x100000/+0x200000 로 call 주소 고쳐 씀, 보호 없음) ③ execution time(파일 그대로, CPU 가 +100000/+200000) | 주소 변환 시점, 주소 변환, 기말고사 |
| kmem_percpu | 과제2 ①: Before kmem.lock 하나에 CPU0·1·2 가 줄 — holder 만 kalloc(), 나머지 spinning·#test-and-set 증가 → After kmem[0..2] lock·free list 각자, 세 CPU 동시 kalloc (#test-and-set 0) → CPU1 list 비음 → kmem[0].lock 만 잠깐 잡고 page 3개 steal → kalloc 성공 | 과제2 xv6 lock, per-CPU free list |
| bcache_hash | 과제2 ②: Before bcache.lock 하나 + LRU 리스트, P1·P2·P3 spinning → After blockno % 13 의 13 bucket: bget(27)→bucket 1 hit r1→2 ‖ bget(18)→bucket 5 동시 → bget(40) miss → bcache.lock, bucket 7 의 r0 buf(blk 59) → lock 1→7 → bucket 1 로 옮겨 blockno=40 (NBUF 30 그대로) | buffer cache, bcache 해시 버킷 |
| segment_map | 14강 p.6·p.10~12: 주소 공간 code/heap/stack 이 물리 28K/32K/34K 로 따로 옮겨짐 → VA 4200 = 01|offset 104 → 34920 → VA 15KB = 11|3072 − 4096 → 27KB | 세그멘테이션 |
| tlb_lookup | 15강 p.33~35·p.38: hit(VPN 27 → TLB 59 → 메모리 1번) vs miss(VPN 40 → PTEA → page table → TLB 갱신 → 메모리 2번) | TLB, TLB hit와 miss, 페이징 |
| two_level_walk | 16강 p.24: VA 5844 = 5|11|20 → PDBR+5 → PDE → +11 → PTE 230 → PA 14740, 메모리 접근 1·2·3, invalid PDE 13개 아래 PT page 없음 | 다단계 주소 변환 계산, multi-level page table, 고급 페이지 테이블 |
| thp_promotion | 16강 p.41~44: 흩어진 8 frame → compaction(빨간 화살표) → promotion(PDE 가 Huge Page 직접, PT page 불필요, TLB 8→1) → demotion(VPN 7 안 씀 → 7개 재매핑·frame 반납) | transparent huge page, 고급 페이지 테이블 |
| priority_inversion | H/M/L Gantt: ① L 락 보유 → H 선점·락 대기 → M 이 L 선점 → H 대기 7 단위 ② priority inheritance: L 을 H 급으로 → M 선점 불가 → H 대기 2 단위 | priority inversion |
| clock_hand | 17강 p.47: B(1) 를 0 으로 지우고 C(0) 를 victim 으로, X 삽입 | Clock 알고리즘 |
| disk_seek_rotate | 18강 p.26~28: 안쪽 파란 sector 다음 바깥 빨간 sector — seek(arm 이동) → rotational latency(반시계 회전) → transfer, 오른쪽에 9 : 4 : 0.02 ms 실제 비율 막대 | 디스크 접근 시간, HDD 구조, I/O 장치 |
| dma_flow | 18강 p.15 DMA 6단계: driver 지시 → disk controller → byte 가 DMA 를 거쳐 buffer X, C 4→0 → interrupt | PIO와 DMA |
| looping_lru | 17강 p.42 Looping Sequential 축소판: 0~4 두 바퀴, frame 4개(LRU, 내보낸 page = 다음 참조, hit 0/10) vs 5개(hit 5/10) | 페이지 교체 정책 |
| page_fault_flow | 17강 p.19~23: Reference → Trap → victim VP 4 → VP 3 가져오기 → PTE 갱신 → 재실행 | 스와핑, page fault |
| cow_fault_flow | 과제3: 부모·자식이 frame B 공유(R-U COW, rc 2) → 자식 store → scause 15·stval 0x1010 → kalloc N → memmove → 자식 PTE → N RWU, rc[B] 1 → epc 그대로 재실행 | COW fork |
| refcount_lifecycle | 과제3: frame B 의 rc 가 kalloc 1 → fork 2 → fork 3 → 자식 1 COW 복사 2 → 자식 2 exit 1 → 부모 exit 0 → free list | reference count |
| megapage_vs_4k | 과제3: 같은 VA 0x4053A8 을 L2→L1→L0(4 KB) 와 L2→L1 leaf(2 MB) 로, VA 칸 9·9·9·12 → 9·9·21, PTE 512 개 vs 1 개 | 과제3 xv6 cow, superpage |
| path_lookup | 19강 p.9~10: open("/foo/bar.txt") — p.10 트리에서 / → foo → bar.txt 강조, 오른쪽 inode 2 → 데이터(foo 10) → inode 10 → 데이터(bar.txt 20) → inode 20 → "hello\n" (10·11·20 은 가정값) | 디렉터리 |
| hard_vs_soft_link | 19강 p.33·p.38·p.40: 왼쪽 ln file file2(같은 inode 12345, Links 1→2), 오른쪽 ln -s(새 inode 13579, 데이터 "file", 점선이 이름 file 로) → cat file2 둘 다 hello → rm file(왼쪽 Links 1, 오른쪽 12345 해제) → cat file2: hello vs No such file (dangling) | 파일과 디렉터리, symbolic link |
| mem_hierarchy_fetch | 13강 p.7·p.10: L0~L5 피라미드에서 X 첫 접근 L1 miss(1) → L2 miss(+10) → DRAM hit(+100) = 111 cycles, 64B block 이 L2·L1 에 남음 → X+4 는 L1 hit 1 cycle | 메모리 계층 |
| locality_stride | 13강 p.9 루프: a[0..31](int 4B, block 64B 가정) 커서가 지나가며 a[0]·a[16] 만 miss, 나머지 hit(spatial) · sum 박스와 루프 줄이 매 반복 깜빡(temporal) → miss 2 · hit 30 | locality |
| heap_stack_grow | 13강 p.21~24: 16KB 주소 공간에서 malloc 으로 heap↓, 함수 호출로 stack↑ → mem.c PID 2413·2414 가 같은 heap 0xcf2010 을 찍지만 MMU 가 서로 다른 물리 칸으로 | 가상 주소 공간 |
| free_list_alloc | 13강 p.51~53: free list 32KB→16KB→48KB, lookup 으로 맨 앞 32KB 를 빼서 프로세스 적재(base 32KB·bounds 16KB) → exit → 32KB 노드가 리스트 앞으로 복귀 | free list |
| code_share_protect | 14강 p.13~15: A·B segment table 이 code 를 같은 물리 32KB(RE)로 → A fetch ✓, B read ✓ → B store: ① offset&lt;size ✓ ② base ✓ ③ W∈RE ✗ → Protection Fault | 코드 공유와 protection bit |
| compaction_move | 14강 p.16~17: 빈 칸 8·4·12KB 라 20KB 요청 실패 → ① stop ② Seg A 24→16, B 36→24, C 56→32 복사 ③ base 레지스터 갱신 → 40~64KB 한 덩어리에 20KB 성공 | compaction |
| split_coalesce | 14강 p.22~25: 30-byte heap, malloc(1) 로 (20,10) → (21,9) splitting → (p.24 상태) 가운데 free → (10,10)(0,10)(20,10) 이라 malloc(15) 실패 → coalescing (0,30) | splitting과 coalescing |
| malloc_header_free | 14강 p.26~28: malloc(20) 이 header(size 20, magic 1234567) + 20 = 28B 를 떼어 ptr 반환 → free(ptr): hptr = ptr − 8 로 이동, size 읽고 magic 확인 → 28B 반납 | 할당 헤더 |
| embedded_free_list | 14강 p.31~36: 4KB heap 노드 (0,4088) → malloc(100)×3 으로 (108,3980) → (324,3764) → free 108·0·216 이 앞에 붙어 head → 216 → 0 → 108 → 324 (조각 4개) | embedded free list |
| linear_pt_index | 15강 p.15~20: page table [3,7,5,2], VA 21 = 01·0101 → PTBR + 1×4 → PFN 7 → PA 117 → 32비트·4KB 면 2^20 칸 × 4B = 4MB 막대 | 페이지 테이블 |
| tlb_sw_miss | 15강 p.42~44: software-managed TLB miss ① exception(kernel mode) ② handler ③ page table lookup ④ 특권 명령 TLB write ⑤ return-from-trap ⑥ retry hit → p.44 HW/SW 비교 | TLB miss 처리 |
| hybrid_seg_pt | 16강 p.13·p.15·p.16: naïve 16칸 PT → segment 별 PT(1·1·3칸) → Seg 10·VPN 0 &lt; Bound 1 → Base+0 → PFN 15 → VPN 3 ≥ Bound → Memory Trap → 가변 크기 표의 external fragmentation | hybrid approach |
| pd_valid_saving | 16강 p.19·p.22: linear PT 4 page(PFN 201~204) 중 202·203 이 전부 invalid → PD(PFN 200) [(1,201),(0),(0),(1,204)] 로 Not Allocated, 4 → 3 page → VPN 5 는 PDE 에서 exception | page directory |
| inverted_hash | 16강 p.32·p.35: VPN 100 → hash 500 → 200 ✗ → 400 ✗ → 100 ✓(표 참조 3번) → Table Index = PFN → PA | inverted page table |
| huge_page_reach | 16강 p.38: TLB 4칸(가정)으로 같은 2MB 영역 8곳 접근 — 4KB page 는 매번 miss·walk(8/8), 2MB page 는 첫 miss 뒤 hit(1/8) | huge page |
| swap_space_move | 17강 p.14~15: PFN 0~3 · Block 0~7 배치에서 (예시) PFN 0 의 Proc 0 VPN 0 → 빈 Block 2 로 swap out, Block 0 의 VPN 1 → PFN 0 swap in, OS 기록 갱신 | swap space |
| eat_bar | 17강 p.24~26: 1000번 총 시간 막대 999×200 ns(파랑) vs fault 1번 8 ms(빨강) → ÷1000 = 8,199.8 ns(≈40배) → 220 ns 목표면 p &lt; 1/400,000 | effective access time |
| working_set_thrash | 17강 p.27·p.54: frame 3개(LRU 가정) — WS {A,B,C} 는 miss 3 뒤 hit 6, WS {A..E} 는 9번 모두 miss·swap 왕복(thrashing) → p.54 CPU utilization 곡선 위 점이 급락 | working set과 thrashing |
| swap_daemon_watermark | 17강 p.28: frame 20개(LW 5·HW 14 가정) 빈 page 게이지 12 → 4 (LW 아래, daemon 깨어나 evict) → 14 (HW, 잠) → 9 (LW 위, 그대로 잠) | swap daemon |
| dirty_writeback | 17강 p.50·p.53: clean victim 은 I/O 없이 버림 → dirty victim 은 write back 후 비움(write 1) → dirty C·E·F 를 pending writes 로 모아 한 번에 write | demand paging |
| device_protocol | 18강 p.6~9: canonical device 의 Status·Command·Data 레지스터 + p.9 코드 네 줄 하이라이트 — ① while(STATUS==BUSY) read 꼬리표 왕복(polling) → ② data 쓰기(PIO) → ③ command 쓰기(장치 시작, BUSY) → ④ 다시 polling → READY | canonical device |
| port_vs_mmio | 18강 p.16~18: 왼쪽 outb(0x1f2, reg) 가 I/O port 공간의 0x1f2 로(privileged), 오른쪽 mov 두 줄 — 보통 주소는 Main memory, I/O 범위 주소는 HW 가 장치로 | memory-mapped I/O |
| lba_remap | 18강 p.29~30: OS 가 logical block 0~5 요청 → disk controller → 바깥 track 이웃 sector 0~3 은 회전만으로 줄줄이, bad sector 4 는 안쪽 track remap 위치로 seek, 돌아오니 sector 5 가 지나가 거의 한 바퀴 대기 | logical block |
| raid0_raid1 | 18강 p.44~47: 디스크 2개를 RAID 0(A1~A8 번갈아, 4 단위에 8 블록)·RAID 1(A1~A4 양쪽 복사, 4 블록) 으로 → Disk 1 고장: RAID 0 은 A2·A4·A6·A8 손실, RAID 1 은 Disk 0 사본 → 0.0975 vs 0.0025 | RAID 0과 RAID 1 |
| raid4_parity | 18강 p.49: Disk 0~2 = 101, 010, 011 을 bit 자리마다 XOR → parity 100 (Disk 3) → Disk 1 고장 → 101 ⊕ 011 ⊕ 100 을 bit 마다 → 010 복구 | RAID 4와 parity |
| raid5_parallel | 18강 p.48·p.50: A1 과 B2 동시 쓰기 — RAID 4 는 Ap·Bp 가 둘 다 Disk 3 이라 Bp 대기(2 단위), RAID 5(Ap D3, Bp D2, Cp D1, Dp D0)는 네 디스크 동시(1 단위) | RAID 5와 RAID 6 |
| cwd_relative_path | 19강 p.6 트리(/ → home → dgist·coruslab, file1·file2): 절대 경로 /home/dgist/file1 은 / 에서, 상대 경로 dgist/file1 은 cwd(home, We are here)에서 → 같은 file1 → chdir("/") 후 같은 상대 경로가 /dgist 를 못 찾음 | 경로와 working directory |
| perm_octal | 19강 p.12~13: 9 칸에 111 101 001 → 자리값 4·2·1 곱 → 7·5·1 → 751 → 칸이 rwx r-x --x 로 → ls -l /bin/vi 줄 | 권한 비트 |
| atomic_rename | 19강 p.24 코드 다섯 줄 하이라이트: tmp 엔트리·inode Y 생성 → write 는 메모리에만 → fsync 로 디스크 → close → rename 으로 foo.txt 엔트리가 inode Y 로 한 번에, 옛 inode X 해제. 오른쪽 아래 "지금 꺼지면 foo.txt = 옛/새" 배너 | rename과 atomic update |
| mkdir_dot_entries | 19강 p.28: mkdir("foo") — inode bitmap 에서 새 inode N(directory) → N 의 블록에 (N, ".")·(P, "..") → 부모 P 블록에 (N, "foo") → P link count 25 → 26, N link count 2 → ls -al 의 ./ 2, ../ 26 | 디렉터리 API |
| vsfs_layout_build | 20강 p.3~8: 64 블록 8×8 격자를 D(8~63) → I(3~7, 확대: 256 B inode 16 개, 5 × 16 = 80) → i(1)·d(2) bitmap → S(0, 내용 예시) 순서로 채우고 mount 때 S 부터 읽어 I·D 위치를 앎 | vsfs 디스크 배치 |
| bitmap_alloc | 20강 p.6~7: inode bitmap 1111 0100… 을 ▲ 가 앞에서부터 훑어 4 번 → inode 4, data bitmap 1101 0000… 에서 2 번 → data block 2, inode 4 포인터 = 2, 바뀐 블록 넷 | bitmap과 free space |
| indirect_walk | 20강 p.17 그림 번호 그대로: 파일 블록 0 → 27 (읽기 2), 블록 12 → 72 → 100 (3), 블록 1036 → 3942 → 104 → 1034 (4), 오른쪽 디스크 읽기 목록 | multi-level index |
| dir_entry_scan | 20강 p.18 표를 (inode #, 길이, 이름+NUL) 바이트 띠로: lookup("foobar") 가 길이 칸을 보고 건너뛰며 5 번째에서 inode 24 → 대비: 256 B 고정 칸이면 4 KB 에 16 개 | 디렉터리 구성 |
| write_buffer_fsync | 20강 p.25: 두 줄 — write(v1~v3) 가 page cache 의 같은 블록만 바꿈 → close() 는 아무것도 안 보냄 → 위: fsync() 로 v3 하나 디스크(쓰기 1 번) / 아래: 전원 꺼짐, v3 사라지고 디스크는 v0 | caching과 buffering |
| ffs_fragment | 21강 p.4: A1 A2 B1 B2 C1 C2 D1 D2 → B, D 삭제 → E1 E2 는 B 자리, E3 E4 는 D 자리 → E 읽기: head 가 C1·C2 를 건너뜀 | Fast File System |
| ffs_placement | 21강 p.10·p.12 표(그룹 0~7, inode·data 10 칸)를 /, a, b, c, d, e, f 순서로 나란히 채움 → /a/c, /a/d, /a/e 차례로 열기: FFS 는 그룹 1 한 줄, 흩는 쪽은 그룹 3 → 4 → 5 | FFS 배치 정책 |
| large_file_chunks | 21강 p.15~17: 위 — 큰 파일 0~9 가 G2 를 채워 작은 파일 s 가 G3 로 밀림 / 아래 — chunk 01→G2, 23→G4, 45→G6, 67→G8, 89→G0, s 는 G2 → amortization(409.6 KB 50%, 약 4 MB 90%, FFS 는 4 MB 마다) | large-file exception |
| extent_vs_ptr | 21강 p.20: 파일 0~250 = 디스크 50~300 — indirect 포인터 칸 250 개가 행마다 차오름 vs extent 한 줄 → 삭제도 칸마다 vs 한 줄 → 조각난 파일은 길이 1 extent 가 블록마다 | extent |
| delayed_alloc | 21강 p.23: A0 B0 A1 B1 T A2 B2 쓰고 rm T — 위(바로 할당): 디스크에 섞이고 T 자리 구멍, 할당 7 번 / 아래(delayed): page cache 에 모았다가 flush 때 A0~A2, B0~B2 이어서(요청 2 번), T 는 할당 안 함 → flush 전 전원이 나가면 손실 | preallocation과 delayed allocation |
| journal_write_flow | 22강 p.23~34: 메모리 I[v2]·B[v2]·Db → ① 저널에 TxB·I·B·Db → ② TxE(commit) → ③ 제자리에(checkpoint) → ④ journal superblock 에 free | FSCK와 Journaling, data journaling |
| circular_log | 22강 p.31~34: Tx1~Tx8 로 저널이 참 → Tx1~3 checkpoint → free(oldest Tx4) → Tx9·Tx10 이 앞 칸으로 wrap | circular log |
| journal_modes | 22강 p.35: 같은 append 를 Journal / Ordered(Db 먼저 제자리) / Writeback(Db 순서 무관) 세 줄로 | ext3 journaling mode |
| lfs_segment_append | 23강 p.5~6: D[j,0]~D[j,3], I[j], D[k,0], I[k] 가 write buffer 에 1/7…7/7 로 쌓임 → 한 덩어리로 A0~A6 에 내려감(segment) → I[j]→A0~A3, I[k]→A5 포인터 → 하나씩 쓰면 T_rotate − δ 대기 비교 | segment와 write buffering |
| lfs_roll_forward | 23강 p.21~23: CR1(TS1·TS1, Tail S3)·CR2(TS2·TS2, S2) → S4, S5 추가 → CR2 를 TS3 로 쓰다 crash(끝 TS2) → TS3 ≠ TS2 버림, CR1 사용(Case 1) → ❶ CR1 ❷ log 끝 S3 ❸ S4 반영, 쓰다 만 S5 에서 멈춤(Case 2) | LFS crash recovery |

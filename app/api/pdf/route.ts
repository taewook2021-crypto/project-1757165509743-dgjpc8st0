import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    // In a real app, you would process the PDF here
    // For now, we'll return mock data
    const mockQuestions = [
      {
        id: '1',
        question: '리액트의 주요 특징 중 하나인 "단방향 데이터 흐름"의 장점은 무엇인가요?',
        answer: '데이터의 흐름을 예측하기 쉽고, 디버깅이 용이하며, 애플리케이션의 상태 관리가 명확해집니다.',
        category: 'React 기초',
        pageNumber: 1
      },
      {
        id: '2',
        question: 'useState Hook과 useReducer Hook의 차이점은 무엇인가요?',
        answer: 'useState는 간단한 상태 관리에 적합하고, useReducer는 복잡한 상태 로직이나 여러 하위 값을 포함하는 상태를 관리할 때 유용합니다.',
        category: 'React Hooks',
        pageNumber: 3
      },
      {
        id: '3',
        question: 'Next.js의 SSR(Server-Side Rendering)과 SSG(Static Site Generation)의 차이점은?',
        answer: 'SSR은 매 요청마다 서버에서 페이지를 렌더링하고, SSG는 빌드 시점에 페이지를 생성합니다. SSR은 동적 데이터에, SSG는 정적 콘텐츠에 적합합니다.',
        category: 'Next.js',
        pageNumber: 5
      },
      {
        id: '4',
        question: 'TypeScript에서 interface와 type의 차이점은 무엇인가요?',
        answer: 'interface는 확장이 가능하고 선언 병합이 가능하며, type은 유니온 타입이나 튜플 등 더 다양한 타입을 정의할 수 있습니다.',
        category: 'TypeScript',
        pageNumber: 7
      },
      {
        id: '5',
        question: 'Tailwind CSS의 주요 장점은 무엇인가요?',
        answer: '유틸리티 우선 접근법으로 빠른 개발이 가능하고, 일관된 디자인 시스템을 구축하기 쉬우며, 번들 크기를 최적화할 수 있습니다.',
        category: 'CSS',
        pageNumber: 10
      }
    ]

    return NextResponse.json({
      fileName: file.name,
      pageCount: 15,
      questions: mockQuestions.map(q => ({ ...q, selected: false }))
    })
  } catch (error) {
    console.error('PDF processing error:', error)
    return NextResponse.json(
      { error: 'Failed to process PDF' },
      { status: 500 }
    )
  }
}
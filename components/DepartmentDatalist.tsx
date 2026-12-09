// 학과 입력칸 자동완성: 이미 쓰고 있는 학과 이름을 골라 쓰게 해서 "웹디자인"/"웹 디자인" 같은 갈라짐을 줄인다.
export default function DepartmentDatalist({ options }: { options?: string[] }) {
  if (!options || options.length === 0) return null;
  return (
    <datalist id="department-options">
      {options.map((d) => (
        <option key={d} value={d} />
      ))}
    </datalist>
  );
}

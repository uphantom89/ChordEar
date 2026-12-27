// Kho dữ liệu bài hát tham chiếu (VN & EN, 80s -> nay)
// Có thể copy block này sang hội thoại khác để nhờ AI thêm bài mới.
window.CONSERVATOIRE_REPERTOIRE = {
  version: 1,
  schemaNote: "Mỗi bài có: id, title, artist, era (80s|90s|00s|10s|20s), levels[], keyMidi, mode, prog[], melodyIntervals[]",

  VN: [
    // 80s - 90s (Nền tảng I, IV, V, vi, i, iv, v, VI, VII)
    { id: "vn-80-1", title: "Tình Thôi Xót Xa (mẫu)", artist: "Nhạc trẻ 80s-90s", era: "80s", levels: [1, 2], keyMidi: 60, mode: "major", prog: ["I", "V", "I", "V"], melodyIntervals: [[0,4,7,4],[7,11,14,11],[0,4,7,12],[7,4,2,0]] },
    { id: "vn-90-1", title: "Tình Đơn Phương (mẫu)", artist: "Lam Trường idiom", era: "90s", levels: [2, 3], keyMidi: 60, mode: "major", prog: ["I", "V", "vi", "IV"], melodyIntervals: [[7,7,4,2],[2,4,7,9],[9,7,4,2],[5,4,2,0]] },
    { id: "vn-90-2", title: "Bông Hồng Thủy Tinh (mẫu)", artist: "Bức Tường idiom", era: "90s", levels: [2, 5], keyMidi: 57, mode: "minor", prog: ["i", "iv", "v", "i"], melodyIntervals: [[0,3,7,12],[5,8,12,8],[7,10,7,3],[0,3,7,0]] },
    { id: "vn-90-3", title: "Kiếp Ve Sầu (mẫu)", artist: "Lam Trường idiom", era: "90s", levels: [3, 4], keyMidi: 60, mode: "major", prog: ["I", "vi", "IV", "V"], melodyIntervals: [[4,7,9,7],[9,12,9,7],[5,9,12,9],[7,11,14,11]] },

    // 00s (Mở rộng ii, iii, đảo ngữ, 7th)
    { id: "vn-00-1", title: "Mưa Trên Cuộc Tình (mẫu)", artist: "V-Pop 2000s", era: "00s", levels: [3, 4], keyMidi: 60, mode: "major", prog: ["vi", "IV", "I", "V"], melodyIntervals: [[9,12,16,12],[5,9,12,9],[0,4,7,12],[7,11,14,11]] },
    { id: "vn-00-2", title: "Công Chúa Bong Bóng (mẫu)", artist: "V-Pop 2000s", era: "00s", levels: [2, 3, 4], keyMidi: 67, mode: "major", prog: ["I", "V", "vi", "IV"], melodyIntervals: [[7,11,12,11],[7,4,2,4],[9,7,4,2],[5,4,2,0]] },
    { id: "vn-00-3", title: "Phố Xa (mẫu)", artist: "Ballad 2000s", era: "00s", levels: [4, 6, 7], keyMidi: 60, mode: "major", prog: ["Imaj7", "vi7", "ii7", "V7"], melodyIntervals: [[7,11,14,11],[9,12,16,12],[5,9,12,9],[7,11,14,11]] },

    // 10s (Pop ballad, 1st inversions, secondary dominants)
    { id: "vn-10-1", title: "Em Của Ngày Hôm Qua (mẫu)", artist: "V-Pop 2010s", era: "10s", levels: [3, 4, 6], keyMidi: 60, mode: "major", prog: ["I", "V6", "vi", "IV6"], melodyIntervals: [[4,7,12,7],[7,11,14,11],[9,12,16,14],[9,12,17,12]] },
    { id: "vn-10-2", title: "Tháng Tư Là Lời Nói Dối Của Em (mẫu)", artist: "Hà Anh Tuấn idiom", era: "10s", levels: [3, 4, 7], keyMidi: 60, mode: "major", prog: ["I", "V", "vi", "IV"], melodyIntervals: [[7,9,12,9],[7,4,2,4],[9,12,16,12],[5,9,12,7]] },
    { id: "vn-10-3", title: "Một Nhà (mẫu)", artist: "Da LAB idiom", era: "10s", levels: [2, 3, 7], keyMidi: 67, mode: "major", prog: ["Imaj7", "vi7", "IV", "V7"], melodyIntervals: [[4,7,11,7],[4,2,0,2],[5,9,12,9],[7,11,14,11]] },
    { id: "vn-10-4", title: "Lạc Trôi (mẫu)", artist: "V-Pop 2010s", era: "10s", levels: [5, 8], keyMidi: 57, mode: "minor", prog: ["i", "VI", "bVII", "v"], melodyIntervals: [[0,7,12,10],[8,12,15,12],[10,14,17,14],[7,10,7,3]] },

    // 20s (Hiện đại, mượn hợp âm, V/V)
    { id: "vn-20-1", title: "Nàng Thơ (mẫu)", artist: "Hoàng Dũng idiom", era: "20s", levels: [4, 7, 8], keyMidi: 60, mode: "major", prog: ["Imaj7", "V/V", "ii7", "V7"], melodyIntervals: [[7,11,16,14],[6,9,14,12],[5,9,12,9],[7,11,14,11]] },
    { id: "vn-20-2", title: "Có Không Giữ Mất Đừng Tìm (mẫu)", artist: "V-Pop 2020s", era: "20s", levels: [3, 6, 8], keyMidi: 60, mode: "major", prog: ["vi", "IV", "I", "V/V"], melodyIntervals: [[9,12,16,14],[9,12,17,12],[7,12,16,12],[6,9,14,11]] },
    { id: "vn-20-3", title: "Ngày Mai Em Đi Mất (mẫu)", artist: "V-Pop 2020s", era: "20s", levels: [5, 7, 8], keyMidi: 64, mode: "minor", prog: ["i", "iv", "bVI", "V7"], melodyIntervals: [[0,3,7,12],[5,8,12,10],[8,12,15,12],[7,11,14,11]] }
  ],

  EN: [
    // 80s
    { id: "en-80-1", title: "Stand by Me (motif)", artist: "80s Soul/Pop", era: "80s", levels: [1, 2, 3], keyMidi: 60, mode: "major", prog: ["I", "vi", "IV", "V"], melodyIntervals: [[0,0,0,2],[4,4,2,0],[5,5,4,2],[7,7,5,4]] },
    { id: "en-80-2", title: "With or Without You (motif)", artist: "80s Rock", era: "80s", levels: [2, 3], keyMidi: 62, mode: "major", prog: ["I", "V", "vi", "IV"], melodyIntervals: [[7,7,7,9],[7,4,2,4],[9,9,7,4],[5,5,4,2]] },
    { id: "en-80-3", title: "Careless Whisper (motif)", artist: "80s Pop", era: "80s", levels: [4, 7, 8], keyMidi: 65, mode: "minor", prog: ["i", "iv", "bVI", "V7"], melodyIntervals: [[12,10,7,5],[5,7,8,10],[12,15,14,12],[11,14,17,14]] },

    // 90s
    { id: "en-90-1", title: "Wonderwall (motif)", artist: "90s Britpop", era: "90s", levels: [3, 4, 8], keyMidi: 67, mode: "major", prog: ["i", "bVII", "IV", "bVI"], melodyIntervals: [[0,4,7,7],[10,7,5,4],[5,7,9,7],[8,7,5,4]] },
    { id: "en-90-2", title: "Zombie (motif)", artist: "90s Alt", era: "90s", levels: [5, 8], keyMidi: 64, mode: "minor", prog: ["i", "bVI", "I", "bVII"], melodyIntervals: [[0,3,7,12],[8,12,15,12],[4,7,12,11],[10,14,17,14]] },

    // 00s
    { id: "en-00-1", title: "Fix You (motif)", artist: "00s Rock", era: "00s", levels: [2, 3, 4], keyMidi: 60, mode: "major", prog: ["I", "iii", "vi", "IV"], melodyIntervals: [[0,4,7,12],[4,7,11,7],[9,12,16,12],[5,9,12,9]] },
    { id: "en-00-2", title: "Apologize (motif)", artist: "00s Pop", era: "00s", levels: [5, 8], keyMidi: 57, mode: "minor", prog: ["i", "bVI", "III", "bVII"], melodyIntervals: [[0,3,7,10],[8,12,15,12],[3,7,10,12],[10,14,17,14]] },

    // 10s
    { id: "en-10-1", title: "Let Her Go (motif)", artist: "10s Folk/Pop", era: "10s", levels: [3, 4, 6], keyMidi: 60, mode: "major", prog: ["I", "V6", "vi", "IV"], melodyIntervals: [[4,7,12,9],[7,11,14,11],[9,12,16,12],[5,9,12,9]] },
    { id: "en-10-2", title: "Someone Like You (motif)", artist: "10s Ballad", era: "10s", levels: [3, 4, 7], keyMidi: 69, mode: "major", prog: ["I", "V", "vi7", "IV"], melodyIntervals: [[4,7,12,11],[7,11,14,11],[9,12,16,14],[5,9,12,9]] },

    // 20s
    { id: "en-20-1", title: "As It Was (motif)", artist: "20s Pop", era: "20s", levels: [4, 6, 7, 8], keyMidi: 60, mode: "major", prog: ["Imaj7", "V/V", "ii7", "V7"], melodyIntervals: [[7,11,14,12],[6,9,14,12],[5,9,12,9],[7,11,14,11]] },
    { id: "en-20-2", title: "Happier Than Ever (motif)", artist: "20s Alt/Pop", era: "20s", levels: [5, 7, 8], keyMidi: 60, mode: "minor", prog: ["i", "iv", "bVI", "V7"], melodyIntervals: [[0,3,7,12],[5,8,12,10],[8,12,15,12],[7,11,14,11]] }
  ]
};

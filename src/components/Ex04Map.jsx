import Card from 'react-bootstrap/Card'
import Button from 'react-bootstrap/Button'

const Ex04Map = ({ info }) => {
  return (
    <Card className="person-card">
      <div className="person-photo-wrap">
        <Card.Img className="person-photo" variant="top" src={info.imgSrc} alt={`${info.title} 사진`} />
      </div>
      <Card.Body className="person-info">
        <Card.Title as="h3">{info.nameEn}</Card.Title>
        <p className="person-meta">{info.nameKo} <span aria-hidden="true">·</span> {info.birthYear}년생</p>
        <Card.Text>{info.content}</Card.Text>
        <div className="person-footer">
          <Button className="person-link" variant="outline-light" href={info.SNS} target="_blank" rel="noreferrer">
            Instagram <span aria-hidden="true">↗</span>
          </Button>
          {info.photoSource && (
            <a className="photo-credit" href={info.photoSource} target="_blank" rel="noreferrer">
              사진: {info.photoCredit}
            </a>
          )}
        </div>
      </Card.Body>
    </Card>
  )
}

export default Ex04Map
